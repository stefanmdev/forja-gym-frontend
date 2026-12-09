import type { ReactNode } from "react";
import type { Producto } from "../../interfaces/productos";
import { formatearPrecio } from "../../utils/formateador";
import Imagen from "../shared/FotoPlaceholder";

interface CardProductoProps {
  producto: Producto;
  children?: ReactNode;
}

const CardProducto = ({ producto, children }: CardProductoProps) => (
  <article className="tarjeta flex flex-col overflow-hidden">
    <Imagen
      key={producto.imagen}
      src={producto.imagen}
      alt={producto.nombre}
      className="h-48 w-full"
      textoAlternativo={`Foto: ${producto.nombre.toLowerCase()}`}
    />
    <div className="flex grow flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-lg font-semibold tracking-normal text-white normal-case">{producto.nombre}</h3>
        <span className="insignia shrink-0 border-lima/40 bg-lima/10 text-lima">{producto.categoria}</span>
      </div>
      <p className="mt-2 grow text-sm text-texto-suave">{producto.descripcion}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="font-titulo text-xl font-bold text-lima">{formatearPrecio(producto.precio)}</p>
        <p className="text-xs text-texto-suave">
          {producto.stock > 0 ? `${producto.stock} disponibles` : "Sin stock"}
        </p>
      </div>
      {children}
    </div>
  </article>
);

export default CardProducto;
