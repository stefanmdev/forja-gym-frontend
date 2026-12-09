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

// Arma el cuerpo multipart/form-data (PR #13): si ya viene un FormData lo usa directo;
// si viene ServicioFormData, los campos van como texto y la imagen, solo si se eligió un archivo, en "imagen".
const armarFormData = (datos: ServicioFormData | FormData) => {
  if (datos instanceof FormData) return datos;
  const formData = new FormData();
  formData.append("nombre", datos.nombre);
  formData.append("descripcion", datos.descripcion);
  formData.append("visibleEnHome", String(datos.visibleEnHome));
  const archivo = datos.imagen?.[0];
  if (archivo) {
    formData.append("imagen", archivo);
  }
  return formData;
};

// POST /api/servicios -> 201 { mensaje, servicio }, 409 si el nombre existe,
// 400 de validación (array) o de la imagen ({ mensaje })
export const crearServicio = async (datos: ServicioFormData | FormData) => {
  try {
    return await fetch(urlServicios, {
      method: "POST",
      credentials: "include",
      // Sin Content-Type: el navegador lo arma con el boundary del multipart
      body: armarFormData(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// PUT /api/servicios/:id -> 200 { mensaje, servicio }, 404 o 409 si el nombre existe.
// Sin archivo nuevo, el backend conserva la imagen actual.
export const editarServicio = async (id: string, datos: ServicioFormData | FormData) => {
  try {
    return await fetch(`${urlServicios}/${id}`, {
      method: "PUT",
      credentials: "include",
      body: armarFormData(datos),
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
