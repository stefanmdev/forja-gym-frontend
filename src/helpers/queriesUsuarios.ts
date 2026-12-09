import type { Plan, UsuarioFormData } from "../interfaces/usuarios";
import { URL_API, armarQuery } from "./api";

const urlUsuarios = `${URL_API}/usuarios`;

// Administración de usuarios: todas las rutas piden la cookie de un admin
// (sin sesión responden 401 y con un usuario común, 403).

export interface ParametrosUsuarios {
  termino?: string;
  plan?: Plan | "";
  pagina?: number;
  limite?: number;
}

// GET /api/usuarios?termino&plan&pagina&limite -> { usuarios, cantidadUsuarios, paginaActual, totalPaginas }
export const listarUsuarios = async (parametros: ParametrosUsuarios = {}) => {
  try {
    return await fetch(urlUsuarios + armarQuery({ ...parametros }), { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// POST /api/usuarios -> 201 { mensaje, usuario }, 400 de validación o 409 si el email ya existe.
// La cuenta queda verificada: la crea el admin en recepción.
export const crearUsuario = async (datos: UsuarioFormData) => {
  try {
    return await fetch(urlUsuarios, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch (error) {
    console.error(error);
  }
};

// PUT /api/usuarios/:id -> 200 { mensaje, usuario }, 403 si el admin cambia su propio rol, 404 o 409.
// Se arma el body sin password: la contraseña nunca se cambia desde acá.
export const editarUsuario = async (id: string, datos: UsuarioFormData) => {
  try {
    const { nombre, apellido, email, telefono, plan, rol, planVigenteHasta } = datos;
    return await fetch(`${urlUsuarios}/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, apellido, email, telefono, plan, rol, planVigenteHasta }),
    });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/usuarios/:id -> 200 { mensaje }, 403 si es la propia cuenta, 404,
// o 409 si tiene pedidos registrados
export const borrarUsuario = async (id: string) => {
  try {
    return await fetch(`${urlUsuarios}/${id}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
