import type { Clase } from "./clases";

// Respuesta real de GET /api/reservas.
// Son las próximas clases que reservó el usuario, con la misma forma que las de GET /api/clases.
export interface ListadoReservas {
  reservas: Clase[];
}
