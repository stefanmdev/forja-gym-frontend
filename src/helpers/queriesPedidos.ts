import { URL_API } from "./api";

const urlPedidos = `${URL_API}/pedidos`;

// GET /api/pedidos/:id (con sesión) -> 200 { pedido }. Solo devuelve pedidos propios:
// el de otro usuario responde 404, igual que uno inexistente.
export const obtenerPedido = async (id: string) => {
  try {
    return await fetch(`${urlPedidos}/${id}`, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
