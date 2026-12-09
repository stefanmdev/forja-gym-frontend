import { URL_API } from "./api";

const urlPedidos = `${URL_API}/pedidos`;

// POST /api/pedidos (con sesión, sin body): el backend arma el pedido con el carrito guardado
// y los precios de la base, y crea la orden en Mercado Pago (Orders API).
// 201 { mensaje, pedidoId, checkout_url }; 400 si el carrito está vacío, 409 sin stock
// suficiente, 401 si la sesión venció y 502 si Mercado Pago no respondió.
export const crearPedido = async () => {
  try {
    return await fetch(urlPedidos, { method: "POST", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// GET /api/pedidos/:id (con sesión) -> 200 { pedido }. Solo devuelve pedidos propios:
// el de otro usuario responde 404, igual que uno inexistente.
export const obtenerPedido = async (id: string) => {
  try {
    return await fetch(`${urlPedidos}/${id}`, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
