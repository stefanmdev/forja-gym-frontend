import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { LuCheck, LuHourglass, LuRefreshCw, LuX } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { obtenerMensajeError } from "../../helpers/api";
import { obtenerPedido } from "../../helpers/queriesPedidos";
import type { EstadoPedido, Pedido } from "../../interfaces/pedidos";
import { formatearPrecio } from "../../utils/formateador";
import { Cargando } from "../shared/Estados";

interface ContenidoEstado {
  titulo: string;
  texto: string;
  icono: typeof LuCheck;
  color: string;
  insignia: string;
  etiqueta: string;
}

const CONTENIDO: Record<EstadoPedido, ContenidoEstado> = {
  aprobado: {
    titulo: "¡Pago aprobado!",
    texto: "Tu pedido quedó confirmado y te mandamos un mail con el detalle. Mostrá el número de pedido en recepción para retirarlo.",
    icono: LuCheck,
    color: "border-lima text-lima bg-lima/10",
    insignia: "border-lima/40 bg-lima/10 text-lima",
    etiqueta: "Aprobado",
  },
  pendiente: {
    titulo: "Pago pendiente",
    texto: "Mercado Pago todavía está procesando el pago. Cuando se acredite, te avisamos por mail y podés retirar tu pedido.",
    icono: LuHourglass,
    color: "border-amber-400 text-amber-300 bg-amber-400/10",
    insignia: "border-amber-400/40 bg-amber-400/10 text-amber-300",
    etiqueta: "Pendiente",
  },
  rechazado: {
    titulo: "El pago fue rechazado",
    texto: "No se cobró nada. Tus productos siguen en el carrito: podés intentarlo de nuevo con otro medio de pago.",
    icono: LuX,
    color: "border-red-500 text-red-400 bg-red-500/10",
    insignia: "border-red-500/40 bg-red-500/10 text-red-400",
    etiqueta: "Rechazado",
  },
  cancelado: {
    titulo: "El pago se canceló",
    texto: "La orden de pago venció o se canceló, y no se cobró nada. Tus productos siguen en el carrito.",
    icono: LuX,
    color: "border-red-500 text-red-400 bg-red-500/10",
    insignia: "border-red-500/40 bg-red-500/10 text-red-400",
    etiqueta: "Cancelado",
  },
};

// Mismo formato que el id de MongoDB: evita consultar al backend con un enlace roto
const REGEX_ID = /^[a-f\d]{24}$/i;

// Páginas de vuelta de Mercado Pago (mockup 04): /pago/aprobado, /pago/pendiente y /pago/rechazado.
// El backend arma esas URL con ?pedido=<id>. El estado que se muestra es el del pedido en la
// base, que solo cambia con el webhook: la URL indica a qué página volvió, pero no confirma el pago.
const ResultadoPago = ({ estado }: { estado: "aprobado" | "pendiente" | "rechazado" }) => {
  const [parametros] = useSearchParams();
  const { recargarCarrito } = useAppContext();
  const idPedido = parametros.get("pedido") ?? "";
  const idValido = REGEX_ID.test(idPedido);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [cargando, setCargando] = useState(idValido);
  const [error, setError] = useState(idPedido && !idValido ? "El enlace del pedido no es válido." : "");
  // Al sumar 1, se vuelve a consultar el pedido (botón "Actualizar estado")
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    if (!idValido) return;
    let vigente = true;
    const cargarPedido = async () => {
      const respuesta = await obtenerPedido(idPedido);
      if (!vigente) return;
      if (respuesta?.ok) {
        const datos: { pedido: Pedido } = await respuesta.json();
        setPedido(datos.pedido);
        setError("");
        // Con el pago aprobado, el backend ya quitó del carrito lo comprado: se actualiza el contador
        if (datos.pedido.estado === "aprobado") recargarCarrito();
      } else {
        setError(await obtenerMensajeError(respuesta, "No encontramos el pedido"));
      }
      setCargando(false);
    };
    cargarPedido();
    return () => {
      vigente = false;
    };
  }, [idPedido, idValido, recarga, recargarCarrito]);

  if (cargando) return <Cargando texto="Consultando el estado del pago..." />;

  const estadoFinal = pedido?.estado ?? estado;
  const { titulo, texto, icono: Icono, color, insignia, etiqueta } = CONTENIDO[estadoFinal];
  const cantidadProductos = pedido?.items.reduce((total, item) => total + item.cantidad, 0) ?? 0;
  // Mercado Pago puede volver a /pago/aprobado antes de que llegue el webhook
  const confirmando = estado === "aprobado" && pedido?.estado === "pendiente";

  return (
    <section className="flex justify-center px-4 py-16">
      <div className="tarjeta w-full max-w-lg p-6 text-center sm:p-8">
        <div className={`mx-auto flex size-16 items-center justify-center rounded-full border-2 ${color}`}>
          <Icono className="size-8" aria-hidden="true" />
        </div>
        {/* Sin el pedido del backend no se afirma nada: solo la URL no confirma el pago */}
        <h1 className="mt-6 text-4xl text-white sm:text-5xl">{pedido ? titulo : "Estado del pago"}</h1>
        <p className="mt-3 text-texto-suave">
          {!pedido
            ? "No pudimos consultar tu pedido. Cuando Mercado Pago confirme el pago, te avisamos por mail."
            : confirmando
              ? "Estamos esperando la confirmación de Mercado Pago. En unos segundos podés actualizar el estado."
              : pedido.requiereRevision
                ? "Tu pago se acreditó, pero no alcanzó el stock de algún producto. El gimnasio se va a comunicar con vos."
                : texto}
        </p>

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-red-500/40 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {pedido && (
          <dl className="mt-8 space-y-3 rounded-xl border border-borde p-5 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-texto-suave">Pedido</dt>
              <dd className="font-bold break-all text-white">#{pedido._id}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-texto-suave">Estado</dt>
              <dd>
                <span className={`insignia ${insignia}`}>{etiqueta}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-texto-suave">Productos</dt>
              <dd className="text-white">{cantidadProductos}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-texto-suave">Entrega</dt>
              <dd className="text-white">Retiro en recepción</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-borde pt-3">
              <dt className="font-semibold text-white">{estadoFinal === "aprobado" ? "Total pagado" : "Total"}</dt>
              <dd className="font-titulo text-3xl font-bold text-white">{formatearPrecio(pedido.total)}</dd>
            </div>
          </dl>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {pedido?.estado === "pendiente" && (
            <button
              type="button"
              onClick={() => {
                setCargando(true);
                setRecarga(recarga + 1);
              }}
              className="btn-primario px-6 py-3"
            >
              <LuRefreshCw aria-hidden="true" /> Actualizar estado
            </button>
          )}
          {estadoFinal === "rechazado" || estadoFinal === "cancelado" ? (
            <Link to="/carrito" className="btn-primario px-6 py-3">
              Volver al carrito
            </Link>
          ) : (
            pedido?.estado !== "pendiente" && (
              <Link to="/" className="btn-primario px-6 py-3">
                Volver al inicio
              </Link>
            )
          )}
          <Link to="/tienda" className="btn-secundario px-6 py-3">
            Seguir comprando
          </Link>
        </div>
        {pedido && <p className="mt-6 text-xs text-texto-suave">Estado confirmado por nuestro sistema con el aviso de Mercado Pago.</p>}
      </div>
    </section>
  );
};

export default ResultadoPago;
