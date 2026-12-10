import type { ClaseFormData } from "../interfaces/clases";
import { URL_API, armarQuery } from "./api";

const urlClases = `${URL_API}/clases`;

// CRUD de clases. POST, PUT y DELETE piden la cookie de un admin:
// sin sesión responden 401 y con un usuario común, 403.

export interface ParametrosClases {
  termino?: string;
  // _id del servicio
  servicio?: string;
  // "AAAA-MM-DD": fecha trae las clases de ese día y desde, las de ese día en adelante
  fecha?: string;
  desde?: string;
  pagina?: number;
  limite?: number;
}

// GET /api/clases?termino&servicio&fecha|desde&pagina&limite (público)
// -> { clases, cantidadClases, paginaActual, totalPaginas }, ordenadas por fecha y horario
export const listarClases = async (parametros: ParametrosClases = {}) => {
  try {
    return await fetch(urlClases + armarQuery({ ...parametros }));
  } catch (error) {
    console.error(error);
  }
};

// POST /api/clases -> 201 { mensaje, clase }, 400 de validación
export const crearClase = async (datos: ClaseFormData) => {
  try {
    return await fetch(urlClases, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// PUT /api/clases/:id -> 200 { mensaje, clase }, 404, o 409 si el cupo queda por debajo de los inscriptos
export const editarClase = async (id: string, datos: ClaseFormData) => {
  try {
    return await fetch(`${urlClases}/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/clases/:id -> 200 { mensaje }, 404, o 409 si la clase tiene inscriptos
export const borrarClase = async (id: string) => {
  try {
    return await fetch(`${urlClases}/${id}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// GET /api/clases/:id/inscriptos (admin) -> 200 { inscriptos }, 404 si la clase no existe
export const obtenerInscriptos = async (id: string) => {
  try {
    return await fetch(`${urlClases}/${id}/inscriptos`, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
