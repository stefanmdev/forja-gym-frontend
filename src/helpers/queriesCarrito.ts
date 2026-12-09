import { URL_API } from "./api";

const urlCarrito = `${URL_API}/carrito`;

// El carrito se guarda en MongoDB. Funciona con sesión o como invitado: en ese caso el
// backend lo identifica con la cookie httpOnly "carritoInvitado". Por eso todas las
// peticiones llevan credentials: "include". Todas responden { items } con el precio
// y el stock actuales de cada producto.

// GET /api/carrito -> 200 { items }. No crea carritos: sin carrito responde { items: [] }
export const obtenerCarrito = async () => {
  try {
    return await fetch(urlCarrito, { credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// POST /api/carrito { producto, cantidad } -> 200 { mensaje, items }.
// 404 si el producto no está a la venta y 409 si se supera el stock. El precio nunca se envía.
export const agregarAlCarrito = async (idProducto: string, cantidad = 1) => {
  try {
    return await fetch(urlCarrito, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ producto: idProducto, cantidad }),
    });
  } catch (error) {
    console.error(error);
  }
};

// PATCH /api/carrito/:productoId/restar -> 200 { items }. En la última unidad, quita el producto.
export const restarDelCarrito = async (idProducto: string) => {
  try {
    return await fetch(`${urlCarrito}/${idProducto}/restar`, { method: "PATCH", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/carrito/:productoId -> 200 { items }, sin importar la cantidad
export const eliminarDelCarrito = async (idProducto: string) => {
  try {
    return await fetch(`${urlCarrito}/${idProducto}`, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};

// DELETE /api/carrito -> 200 { items: [] }
export const vaciarCarrito = async () => {
  try {
    return await fetch(urlCarrito, { method: "DELETE", credentials: "include" });
  } catch (error) {
    console.error(error);
  }
};
