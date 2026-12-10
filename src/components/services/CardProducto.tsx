import type { ReactNode } from "react";
import type { Producto } from "../../interfaces/productos";
import { formatearPrecio } from "../../utils/formateador";
import Imagen from "../shared/FotoPlaceholder";

interface CardProductoProps {
  producto: Producto;
  // Acciones debajo del precio (por ejemplo, "Agregar al carrito")
  children?: ReactNode;
}

// Tarjeta de producto de la tienda y de la página principal (mockups 01 y 02).
// Si el producto no tiene imagen o no carga, Imagen muestra el recuadro de reemplazo.
const CardProducto = ({ producto, children }: CardProductoProps) => (
  <article className="tarjeta flex flex-col p-3">
    <div className="relative">
      <Imagen
        key={producto.imagen}
        src={producto.imagen}
        alt={producto.nombre}
        className="aspect-4/3 w-full rounded-xl"
        textoAlternativo="Foto del producto"
      />
      {producto.stock === 0 && (
        <span className="insignia absolute top-2 left-2 border-red-500/40 bg-fondo/90 text-red-300">Sin stock</span>
      )}
    </div>
    <div className="flex grow flex-col px-2 pt-4 pb-2">
      <p className="text-xs font-semibold tracking-wider text-texto-suave uppercase">{producto.categoria}</p>
      <h3 className="mt-1 font-sans text-lg font-semibold tracking-normal text-white normal-case">{producto.nombre}</h3>
      <p className="mt-1 line-clamp-2 grow text-sm text-texto-suave">{producto.descripcion}</p>
      <p className="mt-3 font-titulo text-2xl font-bold text-lima">{formatearPrecio(producto.precio)}</p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  </article>
);

export default CardProducto;
