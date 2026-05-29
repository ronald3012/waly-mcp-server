import { CRMApiClient } from '../utils/api-client.js';
export declare function registerLead(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    error: string;
    missingField: string;
    stage?: undefined;
    contactId?: undefined;
    dealId?: undefined;
    isNewContact?: undefined;
    dealMode?: undefined;
    noteCreated?: undefined;
    message?: undefined;
} | {
    success: boolean;
    error: string;
    stage: string;
    missingField?: undefined;
    contactId?: undefined;
    dealId?: undefined;
    isNewContact?: undefined;
    dealMode?: undefined;
    noteCreated?: undefined;
    message?: undefined;
} | {
    success: boolean;
    error: string;
    missingField?: undefined;
    stage?: undefined;
    contactId?: undefined;
    dealId?: undefined;
    isNewContact?: undefined;
    dealMode?: undefined;
    noteCreated?: undefined;
    message?: undefined;
} | {
    success: boolean;
    error: string;
    stage: string;
    contactId: string;
    dealId: string;
    missingField?: undefined;
    isNewContact?: undefined;
    dealMode?: undefined;
    noteCreated?: undefined;
    message?: undefined;
} | {
    success: boolean;
    error: string;
    stage: string;
    contactId: string;
    isNewContact: boolean;
    missingField?: undefined;
    dealId?: undefined;
    dealMode?: undefined;
    noteCreated?: undefined;
    message?: undefined;
} | {
    success: boolean;
    contactId: string;
    dealId: string | undefined;
    isNewContact: boolean;
    dealMode: "created" | "updated";
    noteCreated: boolean;
    message: string;
    error?: undefined;
    missingField?: undefined;
    stage?: undefined;
}>;
export declare const leadTools: {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            contact: {
                type: string;
                description: string;
                properties: {
                    name: {
                        type: string;
                        description: string;
                    };
                    email: {
                        type: string;
                        description: string;
                    };
                    phoneNumber: {
                        type: string;
                        description: string;
                    };
                    nacionalidad: {
                        type: string;
                        description: string;
                    };
                    pais_de_residencia: {
                        type: string;
                        description: string;
                        enum: string[];
                    };
                    intencion_de_operacion: {
                        type: string;
                        description: string;
                        enum: string[];
                    };
                    tipo_de_inmueble: {
                        type: string;
                        description: string;
                        enum: string[];
                    };
                    estado_civil: {
                        type: string;
                        description: string;
                    };
                    ciudad_de_residencia: {
                        type: string;
                        description: string;
                    };
                    profesion_u_oficio: {
                        type: string;
                        description: string;
                    };
                    promedio_de_ingresos_mensuales: {
                        type: string;
                        description: string;
                    };
                    tipo_de_ingreso: {
                        type: string;
                        description: string;
                        enum: string[];
                    };
                };
                required: string[];
            };
            deal: {
                type: string;
                description: string;
                properties: {
                    title: {
                        type: string;
                        description: string;
                    };
                    pipelineId: {
                        type: string;
                        description: string;
                    };
                    uso_del_inmueble: {
                        type: string;
                        description: string;
                        enum: string[];
                    };
                    stageId: {
                        type: string;
                        description: string;
                    };
                    etapa_del_inmueble: {
                        type: string;
                        enum: string[];
                    };
                    proyecto_de_interes: {
                        type: string;
                        enum: string[];
                    };
                    ciudad_de_interes: {
                        type: string;
                    };
                    residencial_o_sector: {
                        type: string;
                    };
                    habitaciones: {
                        type: string;
                    };
                    banos: {
                        type: string;
                    };
                    nivel_del_edificio: {
                        type: string;
                    };
                    parqueos_requerido: {
                        type: string;
                    };
                    forma_de_pago: {
                        type: string;
                        enum: string[];
                    };
                    cuenta_con_el_inicial: {
                        type: string;
                    };
                    esta_precalificado: {
                        type: string;
                    };
                };
                required: string[];
            };
            note: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
}[];
export declare function handleLeadTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=leads.d.ts.map