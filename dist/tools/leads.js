/**
 * Lead Registration Tool — compound action
 *
 * register_lead encapsulates the typical "new prospect from a chat/form" flow:
 *   1. Look up by email (if email provided).
 *   2. If absent, create contact; if present, update with new fields.
 *   3. Create the deal in the requested pipeline (defaults to the pipeline's first stage).
 *   4. Optionally attach a note to the deal.
 *
 * Designed so a conversational agent calls a single tool and never has to
 * thread contactId/dealId between separate LLM-driven tool calls — which is
 * fragile because the model can parallelize dependent calls and pass the email
 * or name as a stand-in for the ID it hasn't received yet.
 */
import { z } from 'zod';
import { validateArgs } from '../utils/validators.js';
import { createContact, updateContact, searchContacts, getContactDetails } from './contacts.js';
import { createDeal, updateDeal } from './deals.js';
import { createNote } from './notes.js';
export async function registerLead(client, args) {
    // Some LLMs (e.g. MiniMax) serialize nested objects as JSON-encoded strings
    // when generating tool calls. Accept both shapes here so the agent doesn't
    // have to retry just because the model wrapped its args in quotes.
    const coerce = (v) => {
        if (typeof v !== 'string')
            return v;
        try {
            const parsed = JSON.parse(v);
            return typeof parsed === 'object' && parsed !== null ? parsed : v;
        }
        catch {
            return v;
        }
    };
    const schema = z.object({
        contact: z.preprocess(coerce, z.record(z.any())),
        deal: z.preprocess(coerce, z.record(z.any())),
        note: z.string().optional(),
    });
    const parsed = validateArgs(schema, args);
    const contact = parsed.contact;
    const deal = parsed.deal;
    const note = parsed.note;
    if (!contact.name || typeof contact.name !== 'string' || !contact.name.trim()) {
        return { success: false, error: "contact.name is required.", missingField: "contact.name" };
    }
    // We dedupe by email when available, by phoneNumber otherwise. At least one is required.
    const hasEmail = typeof contact.email === 'string' && contact.email.trim().length > 0;
    const hasPhone = typeof contact.phoneNumber === 'string' && contact.phoneNumber.trim().length > 0;
    if (!hasEmail && !hasPhone) {
        return {
            success: false,
            error: "contact.email or contact.phoneNumber is required to dedupe leads. Pass the value from the visitor identity block.",
            missingField: "contact.email|contact.phoneNumber",
        };
    }
    for (const k of ['nacionalidad', 'pais_de_residencia', 'intencion_de_operacion', 'tipo_de_inmueble']) {
        if (!contact[k] || typeof contact[k] !== 'string') {
            return {
                success: false,
                error: `contact.${k} is required. See the tool's inputSchema for the valid values.`,
                missingField: `contact.${k}`,
            };
        }
    }
    if (!deal.pipelineId || typeof deal.pipelineId !== 'string') {
        return { success: false, error: "deal.pipelineId is required.", missingField: "deal.pipelineId" };
    }
    if (!deal.title || typeof deal.title !== 'string' || !deal.title.trim()) {
        return { success: false, error: "deal.title is required.", missingField: "deal.title" };
    }
    if (!deal.uso_del_inmueble || typeof deal.uso_del_inmueble !== 'string') {
        return {
            success: false,
            error: 'deal.uso_del_inmueble is required. Pick ONE: "Vivienda principal" | "segunda vivienda" | "alquiler a corto plazo" | "alquiler a largo plazo" | "mixto (segunda vivienda e inversión)". If the prospect mentioned "inversión" in a turistic zone (Bávaro/Punta Cana/Juan Dolio) use "alquiler a corto plazo".',
            missingField: "deal.uso_del_inmueble",
        };
    }
    // --- 1. Resolve contact (find-or-create) ---
    let contactId;
    let isNewContact = false;
    // Try email first (more precise), fall back to phoneNumber.
    if (hasEmail) {
        const searchRes = await searchContacts(client, { query: contact.email, limit: 5 });
        const matches = searchRes?.contacts || [];
        const existing = matches.find((c) => (c.email || '').toLowerCase() === contact.email.toLowerCase());
        if (existing)
            contactId = existing.id;
    }
    if (!contactId && hasPhone) {
        // Normalize digits-only for comparison so "+1 809..." matches "1809..."
        const norm = (s) => s.replace(/[^\d]/g, '');
        const target = norm(contact.phoneNumber);
        const searchRes = await searchContacts(client, { query: contact.phoneNumber, limit: 5 });
        const matches = searchRes?.contacts || [];
        const existing = matches.find((c) => c.phoneNumber && norm(c.phoneNumber) === target);
        if (existing)
            contactId = existing.id;
    }
    if (!contactId) {
        const createRes = await createContact(client, { data: contact });
        if (!createRes.success) {
            return {
                success: false,
                error: `Failed to create contact: ${createRes.error}`,
                stage: 'create_contact',
            };
        }
        contactId = createRes.contactId;
        isNewContact = true;
    }
    else {
        // Merge: only push fields that weren't already filled? For simplicity we send
        // everything; the API takes the latest values. The agent should send only what
        // it actually learned in this conversation.
        const updateRes = await updateContact(client, { contactId, data: contact });
        if (!updateRes.success) {
            // Non-fatal: contact exists, we just couldn't merge new fields. Continue.
            // (We don't want to abort lead registration over a partial update miss.)
        }
    }
    if (!contactId) {
        return { success: false, error: 'Could not resolve contactId after create/search.' };
    }
    // --- 2. Idempotent deal: reuse an existing open deal for this contact in the
    // same pipeline (stage order 0, "Nuevo contacto") instead of creating a duplicate.
    // This makes register_lead safe to call multiple times in a conversation — the
    // LLM commonly does this when it wants to "add more fields", which previously
    // caused 2-3 duplicate deals per lead.
    let dealId;
    let dealMode = 'created';
    try {
        const contactDetails = await getContactDetails(client, { contactId });
        const existingDeals = (contactDetails?.deals || []);
        // summarizeDeal flattens stage.name → stageName; tolerate both shapes.
        const isFirstStage = (d) => d.stage?.order === 0 ||
            d.stage?.name === 'Nuevo contacto' ||
            d.stageName === 'Nuevo contacto';
        const reusable = existingDeals.find((d) => d.pipelineId === deal.pipelineId &&
            (d.status === 'active' || d.status === undefined) &&
            isFirstStage(d));
        if (reusable) {
            dealId = reusable.id;
            dealMode = 'updated';
            const updatePayload = { ...deal };
            delete updatePayload.pipelineId;
            delete updatePayload.stageId;
            const updateRes = await updateDeal(client, { dealId, data: updatePayload });
            if (!updateRes.success) {
                return {
                    success: false,
                    error: `Failed to update existing deal: ${updateRes.error}`,
                    stage: 'update_deal',
                    contactId,
                    dealId,
                };
            }
        }
    }
    catch {
        // Non-fatal: fall through to createDeal below.
    }
    if (!dealId) {
        const dealPayload = { ...deal, contactId };
        const dealRes = await createDeal(client, { data: dealPayload });
        if (!dealRes.success) {
            return {
                success: false,
                error: `Failed to create deal: ${dealRes.error}`,
                stage: 'create_deal',
                contactId,
                isNewContact,
            };
        }
        dealId = dealRes.dealId;
    }
    // --- 3. Optional note ---
    let noteCreated = false;
    if (note && note.trim()) {
        const noteRes = await createNote(client, { dealId, content: note });
        if (noteRes.success !== false)
            noteCreated = true;
    }
    return {
        success: true,
        contactId,
        dealId,
        isNewContact,
        dealMode,
        noteCreated,
        message: `Lead registered. contactId=${contactId}, dealId=${dealId} ` +
            `(${isNewContact ? 'new contact' : 'existing contact updated'}, ` +
            `deal ${dealMode === 'updated' ? 'reused/updated' : 'newly created'})` +
            (noteCreated ? ' with note' : ''),
    };
}
export const leadTools = [
    {
        name: 'register_lead',
        description: 'Register a new lead in one atomic call. Handles the full chain: search-by-email → create-or-update contact → create deal in the requested pipeline → optionally attach a note. ' +
            'Use this instead of calling create_contact + create_deal separately — it eliminates the dependency between calls. ' +
            'You MUST include ALL required fields listed in the schema below. If you call this without `deal.uso_del_inmueble`, the call WILL fail. ' +
            'Returns: { success, contactId, dealId, isNewContact, noteCreated } on success, or { success: false, error, missingField } on failure.',
        inputSchema: {
            type: 'object',
            properties: {
                contact: {
                    type: 'object',
                    description: 'Contact fields. ALL listed below as required must be present.',
                    properties: {
                        name: { type: 'string', description: 'Full name of the prospect (required).' },
                        email: { type: 'string', description: 'Email of the prospect. EITHER email OR phoneNumber is required for deduplication.' },
                        phoneNumber: { type: 'string', description: 'Phone number of the prospect (e.g. "+1 809 555 1234"). EITHER email OR phoneNumber is required for deduplication. Pass whichever the [Identidad del visitante] block provides.' },
                        nacionalidad: { type: 'string', description: 'Free text. E.g., "Dominicana", "Estadounidense", "Española". REQUIRED.' },
                        pais_de_residencia: {
                            type: 'string',
                            description: 'Country where the prospect lives. REQUIRED. Use the EXACT string from the enum.',
                            enum: ['República Dominicana', 'Estados Unidos', 'España', 'Suiza', 'Reino Unido', 'Francia', 'Países Bajos', 'Alemania', 'Argentina', 'Colombia', 'México', 'Perú', 'Chile', 'Centro américa', 'Surinam', 'Guyana Francesa', 'Islas del Caribe', 'Otro'],
                        },
                        intencion_de_operacion: {
                            type: 'string',
                            description: 'What the prospect wants to do. REQUIRED. Note the typo "interncion" is intentional (matches the CRM field key).',
                            enum: ['Comprar una propiedad', 'alquilar una propiedad', 'vender mi propiedad', 'alquilar mi propiedad', 'comprar y alquilar'],
                        },
                        tipo_de_inmueble: {
                            type: 'string',
                            description: 'Type of property the prospect wants. REQUIRED.',
                            enum: ['apartamento', 'penthouse', 'casa', 'villa', 'solar o terreno', 'finca', 'local comercial'],
                        },
                        estado_civil: { type: 'string', description: 'Optional. Free text.' },
                        ciudad_de_residencia: { type: 'string', description: 'Optional. Free text.' },
                        profesion_u_oficio: { type: 'string', description: 'Optional. Free text.' },
                        promedio_de_ingresos_mensuales: { type: 'number', description: 'Optional. Monthly income.' },
                        tipo_de_ingreso: {
                            type: 'string',
                            description: 'Optional.',
                            enum: ['Empleado privado', 'empleado público', 'emprendedor', 'ayudas del Gobierno'],
                        },
                    },
                    required: ['name', 'nacionalidad', 'pais_de_residencia', 'intencion_de_operacion', 'tipo_de_inmueble'],
                },
                deal: {
                    type: 'object',
                    description: 'Deal fields. Title, pipelineId AND uso_del_inmueble are MANDATORY.',
                    properties: {
                        title: { type: 'string', description: 'Short title. Suggest "{prospect name} - {intent} {property type}".' },
                        pipelineId: { type: 'string', description: 'The ID of the pipeline this deal belongs to.' },
                        uso_del_inmueble: {
                            type: 'string',
                            description: 'REQUIRED. Intended use of the property. Map naturally from the prospect\'s words: ' +
                                '"para vivir / mudarme / mi casa" → "Vivienda principal". ' +
                                '"inversión / Airbnb / turistas" in turistic zones (Bávaro/Punta Cana/Juan Dolio/Las Terrenas) → "alquiler a corto plazo". ' +
                                '"inversión / rentar largo plazo" in residential zones (Santo Domingo/Santiago) → "alquiler a largo plazo". ' +
                                '"segunda casa / vacaciones / casa de playa" → "segunda vivienda". ' +
                                'If unsure, default to "alquiler a corto plazo" for investments in turistic zones.',
                            enum: ['Vivienda principal', 'segunda vivienda', 'alquiler a corto plazo', 'alquiler a largo plazo', 'mixto (segunda vivienda e inversión)'],
                        },
                        stageId: { type: 'string', description: 'Optional — defaults to the pipeline\'s first stage.' },
                        etapa_del_inmueble: { type: 'string', enum: ['Proyecto en planos', 'en construcción', 'nueva', 'usada'] },
                        proyecto_de_interes: { type: 'string', enum: ['Palmas de La Romana', 'Vistana Costa Blanca', 'Riviera Costa Blanca', 'Prime Beach Juan Dolio', 'Brisas de Las Colinas 6', 'Brisas de Las Colinas 7', 'Villas del Este', 'Green Park', 'Riverside Jacobo', 'Arroyo Hondo Gardens', 'otro'] },
                        ciudad_de_interes: { type: 'string' },
                        residencial_o_sector: { type: 'string' },
                        habitaciones: { type: 'number' },
                        banos: { type: 'number' },
                        nivel_del_edificio: { type: 'number' },
                        parqueos_requerido: { type: 'number' },
                        forma_de_pago: { type: 'string', enum: ['Financiamiento', 'contado'] },
                        cuenta_con_el_inicial: { type: 'boolean' },
                        esta_precalificado: { type: 'boolean' },
                    },
                    required: ['title', 'pipelineId', 'uso_del_inmueble'],
                },
                note: {
                    type: 'string',
                    description: 'Optional free-text note attached to the new deal (presupuesto, zone of interest, urgency, source — any context worth keeping).',
                },
            },
            required: ['contact', 'deal'],
        },
    },
];
export async function handleLeadTool(toolName, args, client) {
    switch (toolName) {
        case 'register_lead':
            return await registerLead(client, args);
        default:
            throw new Error(`Unknown lead tool: ${toolName}`);
    }
}
//# sourceMappingURL=leads.js.map