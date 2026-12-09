import type { Clase } from "./clases";

// ⏳ Respuesta planificada de GET /api/reservas (backend de reservas todavía pendiente).
// Son las próximas clases que reservó el usuario, con la misma forma que las de GET /api/clases.
export interface ListadoReservas {
  reservas: Clase[];
}
