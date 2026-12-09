import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { LuArrowLeft, LuArrowRight, LuLock, LuMinus, LuPlus, LuShoppingCart, LuStore, LuTrash2 } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { obtenerMensajeError } from "../../helpers/api";
import { agregarAlCarrito, eliminarDelCarrito, restarDelCarrito, vaciarCarrito } from "../../helpers/queriesCarrito";
import { crearPedido } from "../../helpers/queriesPedidos";
import type { ItemCarrito } from "../../interfaces/carrito";
import { alertaError, confirmarAccion } from "../../utils/alertas";
import { formatearPrecio } from "../../utils/formateador";
import { Cargando } from "../shared/Estados";
import Imagen from "../shared/FotoPlaceholder";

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
              {itemsCarrito.map((item) => {
                const ocupado = procesandoId !== "";
                return (
                  <li key={item._id} className="tarjeta flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                    <Imagen key={item.imagen} src={item.imagen} alt={item.nombre} className="size-20 shrink-0 rounded-xl" textoAlternativo="" />
                    <div className="min-w-0 grow basis-40">
                      <h2 className="font-sans text-base font-semibold tracking-normal text-white normal-case">{item.nombre}</h2>
                      <p className="text-sm text-texto-suave">{formatearPrecio(item.precio)} c/u</p>
                      {item.stock === 0 ? (
                        <p className="mt-1 text-xs font-semibold text-red-400">Sin stock: quitalo para poder pagar.</p>
                      ) : (
                        item.cantidad > item.stock && (
                          <p className="mt-1 text-xs font-semibold text-red-400">
                            Solo {item.stock === 1 ? "queda 1 unidad" : `quedan ${item.stock} unidades`}: restá la cantidad.
                          </p>
                        )
                      )}
                    </div>
                    <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                      <div className="flex items-center rounded-lg border border-borde" role="group" aria-label={`Cantidad de ${item.nombre}`}>
                        <button
                          type="button"
                          className="flex size-9 items-center justify-center text-zinc-300 hover:text-white disabled:opacity-40"
                          disabled={ocupado}
                          onClick={() => actualizar(item._id, () => restarDelCarrito(item._id), "No pudimos restar el producto")}
                          aria-label={`Restar una unidad de ${item.nombre}`}
                        >
                          <LuMinus aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-semibold text-white" aria-live="polite">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          className="flex size-9 items-center justify-center text-zinc-300 hover:text-white disabled:opacity-40"
                          disabled={ocupado || item.cantidad >= item.stock}
                          onClick={() => actualizar(item._id, () => agregarAlCarrito(item._id), "No pudimos sumar el producto")}
                          aria-label={`Sumar una unidad de ${item.nombre}`}
                        >
                          <LuPlus aria-hidden="true" />
                        </button>
                      </div>
                      <p className="w-28 text-right font-semibold text-white">{formatearPrecio(item.precio * item.cantidad)}</p>
                      <button
                        type="button"
                        className="btn-icono border-red-500/40 text-red-400 hover:border-red-500 hover:text-red-300"
                        disabled={ocupado}
                        onClick={() => actualizar(item._id, () => eliminarDelCarrito(item._id), "No pudimos quitar el producto")}
                        aria-label={`Quitar ${item.nombre} del carrito`}
                      >
                        <LuTrash2 aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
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

          <aside className="tarjeta p-6 lg:sticky lg:top-24">
            <h2 className="text-3xl text-white">Resumen</h2>
            <dl className="mt-4 space-y-3 border-b border-borde pb-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-300">Productos ({cantidadProductos})</dt>
                <dd className="text-white">{formatearPrecio(total)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-300">Retiro en recepción</dt>
                <dd className="font-semibold text-lima">Sin cargo</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-end justify-between gap-3">
              <p className="font-semibold text-white">Total</p>
              <p className="font-titulo text-4xl font-bold text-white">{formatearPrecio(total)}</p>
            </div>

            {usuario ? (
              <>
                <button type="button" onClick={pagar} disabled={pagando || hayFaltantes || procesandoId !== ""} className="btn-primario mt-5 w-full py-3">
                  {pagando ? "Conectando con Mercado Pago..." : "Pagar con Mercado Pago"} <LuArrowRight aria-hidden="true" />
                </button>
                <p className="mt-4 text-xs text-texto-suave">
                  {hayFaltantes
                    ? "Ajustá las cantidades marcadas en rojo para poder pagar."
                    : "Te llevamos a Mercado Pago para pagar de forma segura. Después volvés acá para ver el estado de tu pedido."}
                </p>
              </>
            ) : (
              <>
                <p className="mt-5 flex gap-2 rounded-xl border border-lima/30 bg-lima/5 p-3 text-sm text-zinc-300">
                  <LuLock className="mt-0.5 shrink-0 text-lima" aria-hidden="true" />
                  <span>
                    <strong className="text-white">Para pagar tenés que iniciar sesión.</strong> Tu carrito queda guardado y volvés acá con los mismos
                    productos.
                  </span>
                </p>
                <Link to="/login" state={{ desde: "/carrito" }} className="btn-primario mt-4 w-full py-3">
                  Iniciar sesión para pagar
                </Link>
                <Link to="/registro" className="btn-secundario mt-3 w-full py-3">
                  Crear cuenta
                </Link>
              </>
            )}
          </aside>
        </div>
      )}
    </section>
  );
};

export default Carrito;
