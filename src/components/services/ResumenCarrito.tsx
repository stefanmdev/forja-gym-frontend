import { Link } from "react-router";
import { LuArrowRight, LuLock } from "react-icons/lu";
import { formatearPrecio } from "../../utils/formateador";

interface ResumenCarritoProps {
  cantidadProductos: number;
  total: number;
  haySesion: boolean;
  // true si algún producto supera el stock disponible: no se puede pagar
  hayFaltantes: boolean;
  ocupado: boolean;
  pagando: boolean;
  alPagar: () => void;
}

// Total de la compra y botón de pago. Sin sesión, invita a iniciarla o a crear una cuenta.
const ResumenCarrito = ({ cantidadProductos, total, haySesion, hayFaltantes, ocupado, pagando, alPagar }: ResumenCarritoProps) => (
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

    {haySesion ? (
      <>
        <button type="button" onClick={alPagar} disabled={pagando || hayFaltantes || ocupado} className="btn-primario mt-5 w-full py-3">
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
);

export default ResumenCarrito;
