
---
# Herramientas Disponibles (47 herramientas)

## Pipelines (5)
- `list_pipelines`: Lista todos los embudos de venta (pipelines), sus etapas y la cantidad de tratos. (sin parámetros)
- `get_pipeline_details`: Obtiene información detallada de un embudo específico, incluyendo todas sus etapas y tratos. (parámetros: *pipelineId)
- `create_pipeline`: Crea un nuevo embudo de venta. (parámetros: *name, description, color, order)
- `update_pipeline`: Actualiza la información de un embudo existente. (parámetros: *pipelineId, name, description, color, order, isActive)
- `delete_pipeline`: Elimina un embudo. (parámetros: *pipelineId)

## Deals/Tratos (7)
- `list_deals`: Busca o lista tratos. Necesaria para obtener el ID de un trato antes de modificarlo. (parámetros: *pipelineId, stageId, labelId, assignedToId, priority, search)
- `get_deal_details`: Obtiene detalles completos sobre un trato específico. (parámetros: *dealId)
- `create_deal`: Crea un nuevo trato en un embudo. (parámetros: *title, *pipelineId, *stageId, description, value, currency, priority, contactId, assignedToId, labelIds, expectedCloseAt)
- `update_deal`: Actualiza un trato existente (ej. agregar nota, cambiar valor). (parámetros: *dealId, title, description, value, currency, priority, status, stageId, contactId, assignedToId, labelIds, expectedCloseAt, closedAt)
- `move_deal_to_stage`: Mueve un trato a una etapa diferente. (parámetros: *dealId, *stageId)
- `delete_deal`: Elimina un trato. (parámetros: *dealId)
- `get_deal_activities`: Obtiene la línea de tiempo de actividad para un trato. (parámetros: *dealId)

## Stages/Etapas (4)
- `list_stages`: Lista todas las etapas para un embudo. (parámetros: *pipelineId)
- `create_stage`: Crea una nueva etapa en un embudo. (parámetros: *pipelineId, *name, *order, description, color)
- `update_stage`: Actualiza una etapa existente. (parámetros: *stageId, name, description, color, order)
- `delete_stage`: Elimina una etapa. (parámetros: *stageId)

## Contacts/Contactos (5)
- `list_contacts`: Lista todos los contactos/clientes de la organización. (parámetros: search, syncStatus)
- `get_contact_details`: Obtiene información detallada de un contacto específico. (parámetros: *contactId)
- `create_contact`: Crea un nuevo contacto/cliente. (parámetros: *name, email, phoneNumber, clientStatus, labelIds, additionalInfo)
- `update_contact`: Actualiza la información de un contacto existente. (parámetros: *contactId, name, email, phoneNumber, clientStatus, labelIds, additionalInfo)
- `search_contacts`: Busca contactos por nombre, correo electrónico o teléfono. (parámetros: *query)

## Products/Productos (11)
- `list_products`: Lista todos los productos en el catálogo. (parámetros: categoryId, isActive, search)
- `get_product_details`: Obtiene información detallada de un producto específico. (parámetros: *productId)
- `list_product_categories`: Lista todas las categorías de productos. (sin parámetros)
- `get_product_category_details`: Obtiene información detallada sobre una categoría de producto específica. (parámetros: *categoryId)
- `create_product`: Crea un nuevo producto en el catálogo. (parámetros: *name, description, sku, price, currency, isActive, categoryId, imageUrl, images)
- `create_product_category`: Crea una nueva categoría de producto. (parámetros: *name, description, color, order)
- `update_product`: Actualiza un producto existente. (parámetros: *productId, name, description, sku, price, currency, isActive, categoryId, imageUrl, images)
- `update_product_category`: Actualiza una categoría de producto existente. (parámetros: *categoryId, name, description, color, order)
- `delete_product`: Elimina un producto permanentemente. (parámetros: *productId)
- `delete_product_category`: Elimina una categoría de producto. (parámetros: *categoryId)
- `add_product_to_deal`: Agrega un producto a un trato. (parámetros: *dealId, *productId, quantity, price)

## Analytics/Analíticas (2)
- `get_pipeline_analytics`: Obtiene análisis completos para un embudo. (parámetros: *pipelineId)
- `get_kanban_snapshot`: Obtiene una vista completa del tablero kanban mostrando todas las etapas y tratos. (parámetros: *pipelineId)

## Notes/Notas (3)
- `create_note`: Agrega una nota a un trato. Crea automáticamente un registro de actividad. (parámetros: *dealId, *content)
- `update_note`: Actualiza el contenido de una nota existente. (parámetros: *noteId, *content)
- `delete_note`: Elimina una nota de un trato. (parámetros: *noteId)

## Calendar/Calendario (5)
- `list_calendar_events`: Lista eventos del calendario con filtros de fechas opcionales. (parámetros: start, end)
- `get_calendar_event`: Obtiene información detallada de un evento de calendario específico. (parámetros: *eventId)
- `create_calendar_event`: Crea un nuevo evento de calendario. Puede asociarse con un trato o asignarse a un usuario. (parámetros: *title, *start, *end, description, allDay, color, dealId, assignedToId)
- `update_calendar_event`: Actualiza un evento de calendario existente. (parámetros: *eventId, title, description, start, end, allDay, color, dealId, assignedToId)
- `delete_calendar_event`: Elimina un evento de calendario permanentemente. (parámetros: *eventId)

## Labels/Etiquetas (4)
- `list_labels`: Lista todas las etiquetas de la organización. Puede filtrar por tipo (deal o contact). (parámetros: type)
- `create_label`: Crea una nueva etiqueta. Las de tipo "deal" solo se asignan a tratos, las de tipo "contact" solo a contactos. (parámetros: *name, *color, *type)
- `update_label`: Actualiza una etiqueta existente. (parámetros: *labelId, name, color)
- `delete_label`: Elimina una etiqueta permanentemente. (parámetros: *labelId)

---