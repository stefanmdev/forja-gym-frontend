import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { LuArrowLeft, LuShoppingCart, LuStore } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { obtenerMensajeError } from "../../helpers/api";
import { agregarAlCarrito, eliminarDelCarrito, restarDelCarrito, vaciarCarrito } from "../../helpers/queriesCarrito";
import { crearPedido } from "../../helpers/queriesPedidos";
import type { ItemCarrito } from "../../interfaces/carrito";
import { alertaError, confirmarAccion } from "../../utils/alertas";
import FilaCarrito from "../services/FilaCarrito";
import ResumenCarrito from "../services/ResumenCarrito";
import { Cargando } from "../shared/Estados";

// Carrito (mockup 03). Se ve y se modifica sin iniciar sesión, pero para pagar hay que
// iniciarla: el backend crea el pedido con el carrito guardado y los precios de la base.
const Carrito = () => {
  const { usuario, setUsuario, itemsCarrito, setItemsCarrito, cargandoCarrito, recargarCarrito } = useAppContext();
  const navegacion = useNavigate();
  // _id del producto que se está modificando ("todos" al vaciar), para desactivar sus botones
  const [procesandoId, setProcesandoId] = useState("");
  const [pagando, setPagando] = useState(false);

  const cantidadProductos = itemsCarrito.reduce((total, item) => total + item.cantidad, 0);
  const total = itemsCarrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
  // Si el stock bajó después de agregar el producto, el backend no deja pagar (409)
  const hayFaltantes = itemsCarrito.some((item) => item.cantidad > item.stock);

  // Ejecuta una acción del carrito y guarda los items que responde el backend
  const actualizar = async (id: string, accion: () => Promise<Response | undefined>, tituloError: string) => {
    setProcesandoId(id);
    const respuesta = await accion();
    setProcesandoId("");
    if (respuesta?.ok) {
      const datos: { items: ItemCarrito[] } = await respuesta.json();
      setItemsCarrito(datos.items);
      return;
    }
    alertaError(tituloError, await obtenerMensajeError(respuesta, "Probá de nuevo"));
    // Por ejemplo, si el producto se ocultó: se muestra el carrito real
    recargarCarrito();
  };

  const vaciar = async () => {
    const confirmado = await confirmarAccion("¿Vaciar el carrito?", "Se van a quitar todos los productos.", "Sí, vaciar");
    if (confirmado) actualizar("todos", vaciarCarrito, "No pudimos vaciar el carrito");
  };

  const pagar = async () => {
    setPagando(true);
    const respuesta = await crearPedido();
    if (respuesta?.ok) {
      const { checkout_url }: { checkout_url: string } = await respuesta.json();
      // Se sale del sitio hacia Mercado Pago, que al terminar vuelve a /pago/aprobado|pendiente|rechazado
      window.location.assign(checkout_url);
      return;
    }
    setPagando(false);
    if (respuesta?.status === 401) {
      // La sesión (JWT de 1 hora) venció: el carrito sigue guardado en la cuenta
      setUsuario(null);
      alertaError("Tu sesión venció", "Iniciá sesión de nuevo para pagar. Tu carrito queda guardado.");
      navegacion("/login", { state: { desde: "/carrito" } });
      return;
    }
    alertaError("No pudimos iniciar el pago", await obtenerMensajeError(respuesta, "Probá de nuevo en unos minutos"));
    recargarCarrito();
  };

  if (cargandoCarrito) return <Cargando texto="Cargando tu carrito..." />;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link to="/tienda" className="inline-flex items-center gap-2 text-sm text-texto-suave hover:text-white">
        <LuArrowLeft aria-hidden="true" /> Seguir comprando
      </Link>
      <h1 className="mt-4 text-5xl text-white sm:text-6xl">Tu carrito</h1>
      <p className="mt-1 text-texto-suave">
        {cantidadProductos} {cantidadProductos === 1 ? "producto" : "productos"}
      </p>

      {itemsCarrito.length === 0 ? (
        <div className="tarjeta mt-10 flex flex-col items-center gap-3 px-6 py-14 text-center">
          <LuShoppingCart className="size-10 text-texto-suave" aria-hidden="true" />
          <p className="font-semibold text-zinc-200">Tu carrito está vacío</p>
          <p className="text-sm text-texto-suave">Sumá suplementos, equipamiento o accesorios desde la tienda.</p>
          <Link to="/tienda" className="btn-primario mt-2">
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <ul className="space-y-3">
              {itemsCarrito.map((item) => (
                <FilaCarrito
                  key={item._id}
                  item={item}
                  ocupado={procesandoId !== ""}
                  alRestar={() => actualizar(item._id, () => restarDelCarrito(item._id), "No pudimos restar el producto")}
                  alSumar={() => actualizar(item._id, () => agregarAlCarrito(item._id), "No pudimos sumar el producto")}
                  alQuitar={() => actualizar(item._id, () => eliminarDelCarrito(item._id), "No pudimos quitar el producto")}
                />
              ))}
            </ul>
            <div className="flex justify-end">
              <button type="button" onClick={vaciar} disabled={procesandoId !== ""} className="text-sm font-semibold text-red-400 hover:text-red-300 disabled:opacity-50">
                Vaciar carrito
              </button>
            </div>

            {/* El backend no guarda direcciones: la entrega es siempre en recepción (pedido del grupo) */}
            <div className="tarjeta p-6">
              <h2 className="text-3xl text-white">Forma de entrega</h2>
              <div className="mt-4 rounded-xl border border-lima/60 bg-lima/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="flex items-center gap-2 font-semibold text-white">
                    <LuStore aria-hidden="true" /> Retiro en recepción
                  </p>
                  <span className="insignia border-borde text-zinc-300">Sin cargo</span>
                </div>
                <p className="mt-1 text-sm text-texto-suave">Lo retirás en el gym mostrando tu número de pedido.</p>
              </div>
            </div>
          </div>

          <ResumenCarrito
            cantidadProductos={cantidadProductos}
            total={total}
            haySesion={usuario !== null}
            hayFaltantes={hayFaltantes}
            ocupado={procesandoId !== ""}
            pagando={pagando}
            alPagar={pagar}
          />
        </div>
      )}
    </section>
  );
};

export default Carrito;
