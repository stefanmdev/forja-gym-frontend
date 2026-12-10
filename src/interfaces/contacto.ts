export type AsuntoContacto = "Consulta general" | "Planes" | "Clases" | "Tienda" | "Otro";

// Datos del formulario de contacto (/contacto)
export interface ContactoFormData {
  nombreCompleto: string;
  email: string;
  // Opcional: puede quedar vacío
  telefono: string;
  asunto: AsuntoContacto;
  mensaje: string;
}
