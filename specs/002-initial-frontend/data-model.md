# Local UI state

Reuse ServiceCategory and INITIAL_CATEGORIES from src/domain/whatsapp.ts. Featured card labels are Limpeza/cleaning, Elétrica/electrical, Reparos/repairs and Jardinagem/gardening. No mutation of the category catalog.

Form: categoryId (existing ID or empty), location (string <=100 characters, trim for validation/feedback). Invalid fields get associated messages. No storage, network submission or personal data collection.

Feedback: null, search, customer or professional. Search feedback includes the validated selected category and location. Open/close does not reset the form. Native dialog manages modal keyboard containment and return focus.
