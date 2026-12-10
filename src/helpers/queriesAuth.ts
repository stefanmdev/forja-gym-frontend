import type { RegistroFormData } from "../interfaces/usuarios";
import { URL_API } from "./api";

const urlAuth = `${URL_API}/auth`;

// Todas las peticiones llevan credentials: "include" para que viaje la cookie de sesión
const opcionesJSON = (metodo: string, datos?: unknown): RequestInit => ({
  method: metodo,
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: datos ? JSON.stringify(datos) : undefined,
});

// POST /api/auth/registro
// 201 { mensaje, usuario } y envía el código por email. 409 si el email existe, 400 de validación.
export const registrarUsuario = async (datos: Omit<RegistroFormData, "confirmarPassword">) => {
  try {
    return await fetch(`${urlAuth}/registro`, opcionesJSON("POST", datos));
  } catch (error) {
    console.error(error);
  }
};

// POST /api/auth/verificar { email, codigo }
// 200 { mensaje } si el código es correcto. 400 si no coincide, venció o la cuenta ya estaba verificada.
export const verificarCorreo = async (email: string, codigo: string) => {
  try {
    return await fetch(`${urlAuth}/verificar`, opcionesJSON("POST", { email, codigo }));
  } catch (error) {
    console.error(error);
  }
};

// POST /api/auth/reenviar-codigo { email }
// 200 con un mensaje genérico. 429 si no pasaron 60 segundos desde el último envío.
export const reenviarCodigo = async (email: string) => {
  try {
    return await fetch(`${urlAuth}/reenviar-codigo`, opcionesJSON("POST", { email }));
  } catch (error) {
    console.error(error);
  }
};

// POST /api/auth/login { email, password }
// 200 { mensaje, usuario } y el backend deja el JWT (1 hora) en una cookie httpOnly.
// 401 si las credenciales no son correctas, 403 si el correo no está verificado.
export const iniciarSesion = async (email: string, password: string) => {
  try {
    return await fetch(`${urlAuth}/login`, opcionesJSON("POST", { email, password }));
  } catch (error) {
    console.error(error);
  }
};

// GET /api/auth/perfil -> 200 { usuario } con la sesión de la cookie, o 401
export const obtenerPerfil = async () => {
  try {
    return await fetch(`${urlAuth}/perfil`, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// POST /api/auth/logout -> 200 { mensaje } y el backend borra la cookie
export const cerrarSesion = async () => {
  try {
    return await fetch(`${urlAuth}/logout`, opcionesJSON("POST"));
  } catch (error) {
    console.error(error);
  }
};
