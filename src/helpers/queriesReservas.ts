import { URL_API } from "./api";

// ⏳ CONEXIÓN PENDIENTE: el backend de reservas todavía no está implementado.
// Estas funciones siguen el contrato planificado. Mientras no exista, el backend responde 404
// y la página muestra el mensaje de error. Al integrarlo, confirmar las respuestas con Postman.
const urlReservas = `${URL_API}/reservas`;

// GET /api/reservas (con sesión) -> { reservas }: las próximas clases que reservó el usuario
export const obtenerMisReservas = async () => {
  try {
    return await fetch(urlReservas, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// POST /api/reservas/:idClase (con sesión) -> 409 si ya está reservada o no hay cupo, 400 si ya empezó
export const reservarClase = async (idClase: string) => {
  try {
    return await fetch(`${urlReservas}/${idClase}`, { method: "POST", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/reservas/:idClase (con sesión) -> 400 si la clase ya empezó
export const cancelarReserva = async (idClase: string) => {
  try {
    return await fetch(`${urlReservas}/${idClase}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
