import type { ServicioFormData } from "../interfaces/servicios";
import { URL_API, armarQuery } from "./api";

const urlServicios = `${URL_API}/servicios`;

// CRUD de servicios (PR #3 de Naza). POST, PUT y DELETE piden la cookie de un admin:
// sin sesión responden 401 y con un usuario común, 403.

export interface ParametrosServicios {
  termino?: string;
  visibleEnHome?: boolean;
  pagina?: number;
  limite?: number;
}

// GET /api/servicios?termino&visibleEnHome&pagina&limite
// -> { servicios, cantidadServicios, paginaActual, totalPaginas }
export const listarServicios = async (parametros: ParametrosServicios = {}) => {
  try {
    return await fetch(urlServicios + armarQuery({ ...parametros }));
  } catch (error) {
    console.error(error);
  }
};

// POST /api/servicios -> 201 { mensaje, servicio }, 409 si el nombre existe, 400 de validación
export const crearServicio = async (datos: ServicioFormData) => {
  try {
    return await fetch(urlServicios, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// PUT /api/servicios/:id -> 200 { mensaje, servicio }, 404 o 409 si el nombre existe
export const editarServicio = async (id: string, datos: ServicioFormData) => {
  try {
    return await fetch(`${urlServicios}/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/servicios/:id -> 200 { mensaje } o 404
export const borrarServicio = async (id: string) => {
  try {
    return await fetch(`${urlServicios}/${id}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
