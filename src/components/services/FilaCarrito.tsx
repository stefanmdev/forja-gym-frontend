import { LuMinus, LuPlus, LuTrash2 } from "react-icons/lu";
import type { ItemCarrito } from "../../interfaces/carrito";
import { formatearPrecio } from "../../utils/formateador";
import Imagen from "../shared/FotoPlaceholder";

interface FilaCarritoProps {
  item: ItemCarrito;
  // true mientras se guarda un cambio del carrito: se desactivan los botones
  ocupado: boolean;
  alRestar: () => void;
  alSumar: () => void;
  alQuitar: () => void;
}

// Un producto del carrito: cantidad, subtotal y aviso si el stock no alcanza
const FilaCarrito = ({ item, ocupado, alRestar, alSumar, alQuitar }: FilaCarritoProps) => (
  <li className="tarjeta flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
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
          onClick={alRestar}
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
          onClick={alSumar}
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
        onClick={alQuitar}
        aria-label={`Quitar ${item.nombre} del carrito`}
      >
        <LuTrash2 aria-hidden="true" />
      </button>
    </div>
  </li>
);

export default FilaCarrito;
