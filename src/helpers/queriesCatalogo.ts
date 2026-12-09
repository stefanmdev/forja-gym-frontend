import type { CategoriaProducto } from "../interfaces/productos";
import { URL_API, armarQuery } from "./api";

const urlCatalogo = `${URL_API}/catalogo`;

export interface ParametrosCatalogo {
  termino?: string;
  categoria?: CategoriaProducto;
  destacado?: boolean;
  orden?: "precio_asc" | "precio_desc" | "destacados";
  pagina?: number;
  limite?: number;
}

export const listarCatalogo = async (parametros: ParametrosCatalogo = {}) => {
  try {
    return await fetch(urlCatalogo + armarQuery({ ...parametros }));
  } catch (error) {
    console.error(error);
  }
};
