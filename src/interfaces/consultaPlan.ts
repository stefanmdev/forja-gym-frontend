import type { Plan } from "./usuarios";

// Datos del formulario de consulta de /planes/:slug (la consigna pide una respuesta automática por mail)
export interface ConsultaPlanFormData {
  nombreCompleto: string;
  email: string;
  telefono: string;
  plan: Exclude<Plan, "sin-plan">;
  mensaje: string;
}
