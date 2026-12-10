import { URL_API } from "./api";

// Reservas de clases: todas las rutas necesitan sesión (401 sin ella).
const urlReservas = `${URL_API}/reservas`;

// GET /api/reservas (con sesión) -> { reservas }: las próximas clases que reservó el usuario
export const obtenerMisReservas = async () => {
  try {
    return await fetch(urlReservas, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// POST /api/reservas/:idClase -> 201 { mensaje, clase }; 409 si ya está reservada o no hay cupo, 400 si ya empezó
export const reservarClase = async (idClase: string) => {
  try {
    return await fetch(`${urlReservas}/${idClase}`, { method: "POST", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/reservas/:idClase -> 200 { mensaje, clase }; 400 si la clase ya empezó, 404 si no había reserva
export const cancelarReserva = async (idClase: string) => {
  try {
    return await fetch(`${urlReservas}/${idClase}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
