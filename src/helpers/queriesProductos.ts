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

// POST /api/productos -> 201 { mensaje, producto }, 409 si el nombre existe, 400 de validación
export const crearProducto = async (datos: ProductoFormData) => {
  try {
    return await fetch(urlProductos, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// PUT /api/productos/:id -> 200 { mensaje, producto }. Pide todos los campos obligatorios.
export const editarProducto = async (id: string, datos: ProductoFormData) => {
  try {
    return await fetch(`${urlProductos}/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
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
