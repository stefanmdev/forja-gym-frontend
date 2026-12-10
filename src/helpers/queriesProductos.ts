import type { CategoriaProducto, ProductoFormData } from "../interfaces/productos";
import { URL_API, armarQuery } from "./api";

const urlProductos = `${URL_API}/productos`;

export interface ParametrosProductos {
  termino?: string;
  categoria?: CategoriaProducto | "";
  activo?: boolean;
  destacado?: boolean;
  pagina?: number;
  limite?: number;
}

// GET /api/productos es público: no hace falta enviar la cookie
export const listarProductos = async (parametros: ParametrosProductos = {}) => {
  try {
    return await fetch(urlProductos + armarQuery({ ...parametros }));
  } catch (error) {
    console.error(error);
  }
};

// POST y PUT reciben multipart/form-data porque pueden llevar la imagen (campo "imagen" de Multer).
// No se define Content-Type: el navegador lo arma con el boundary del FormData.
const armarFormData = (datos: ProductoFormData) => {
  const formData = new FormData();
  formData.append("nombre", datos.nombre);
  formData.append("descripcion", datos.descripcion);
  formData.append("precio", String(datos.precio));
  formData.append("stock", String(datos.stock));
  formData.append("categoria", datos.categoria);
  formData.append("destacado", String(datos.destacado));
  formData.append("activo", String(datos.activo));
  const archivo = datos.imagen?.[0];
  if (archivo) formData.append("imagen", archivo);
  return formData;
};

// POST, PUT y DELETE piden la cookie de un admin: sin sesión responden 401 y con un usuario común, 403
export const crearProducto = async (datos: ProductoFormData) => {
  try {
    return await fetch(urlProductos, {
      method: "POST",
      credentials: "include",
      body: armarFormData(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

export const editarProducto = async (id: string, datos: ProductoFormData) => {
  try {
    return await fetch(`${urlProductos}/${id}`, {
      method: "PUT",
      credentials: "include",
      body: armarFormData(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

export const borrarProducto = async (id: string) => {
  try {
    return await fetch(`${urlProductos}/${id}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
