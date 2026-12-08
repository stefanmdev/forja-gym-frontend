import type { CategoriaProducto, ProductoFormData } from "../interfaces/productos";
import { URL_API, armarQuery } from "./api";

const urlProductos = `${URL_API}/productos`;

// CRUD de productos (PR #4 de Naza). POST, PUT y DELETE piden la cookie de un admin:
// sin sesión responden 401 y con un usuario común, 403.

export interface ParametrosProductos {
  termino?: string;
  categoria?: CategoriaProducto | "";
  activo?: boolean;
  destacado?: boolean;
  pagina?: number;
  limite?: number;
}

// GET /api/productos?termino&categoria&activo&destacado&pagina&limite
// -> { productos, cantidadProductos, paginaActual, totalPaginas }
export const listarProductos = async (parametros: ParametrosProductos = {}) => {
  try {
    return await fetch(urlProductos + armarQuery({ ...parametros }));
  } catch (error) {
    console.error(error);
  }
};

// GET /api/productos/:id -> el producto, 404 o 400 si el id no es válido
export const obtenerProductoPorId = async (id: string) => {
  try {
    return await fetch(`${urlProductos}/${id}`);
  } catch (error) {
    console.error(error);
  }
};

// Arma el cuerpo multipart/form-data (PR #13): los números y booleanos van como texto
// ("15000", "true") y el backend los convierte. La imagen va solo si se eligió un archivo.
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
  if (archivo) {
    formData.append("imagen", archivo);
  }
  return formData;
};

// POST /api/productos -> 201 { mensaje, producto }, 409 si el nombre existe,
// 400 de validación (array) o de la imagen ({ mensaje })
export const crearProducto = async (datos: ProductoFormData) => {
  try {
    return await fetch(urlProductos, {
      method: "POST",
      credentials: "include",
      // Sin Content-Type: el navegador lo arma con el boundary del multipart
      body: armarFormData(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// PUT /api/productos/:id -> 200 { mensaje, producto }. Pide todos los campos obligatorios.
// Sin archivo nuevo, el backend conserva la imagen actual.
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

// DELETE /api/productos/:id -> 200 { mensaje } o 404
export const borrarProducto = async (id: string) => {
  try {
    return await fetch(`${urlProductos}/${id}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
