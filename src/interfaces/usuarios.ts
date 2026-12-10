// Valores del enum PLANES de src/models/usuario.js (backend)
export type Plan = "sin-plan" | "solo-musculacion" | "solo-clases" | "full";

export type Rol = "usuario" | "admin";

// Usuario tal como lo devuelve la API (sin password ni datos del código de verificación)
export interface Usuario {
  _id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  plan: Plan;
  // null = el plan todavía no se pagó. El plan está activo solo si es una fecha futura.
  planVigenteHasta: string | null;
  rol: Rol;
  verificado: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Lo que se envía a POST /api/auth/registro (la confirmación queda solo en el frontend)
export interface RegistroFormData {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  plan: Plan;
  password: string;
  confirmarPassword: string;
}

// Lo que se envía a POST /api/auth/login
export interface LoginFormData {
  email: string;
  password: string;
}

// Respuesta real de GET /api/usuarios (15 por página)
export interface ListadoUsuarios {
  usuarios: Usuario[];
  cantidadUsuarios: number;
  paginaActual: number;
  totalPaginas: number;
}

// Formulario de la administración. password solo se envía al crear (el PUT nunca la acepta).
// planVigenteHasta: "AAAA-MM-DD" o "" si el plan no está pagado.
export interface UsuarioFormData {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  plan: Plan;
  rol: Rol;
  planVigenteHasta: string;
  password?: string;
}
