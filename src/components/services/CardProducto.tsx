import { LuCheck, LuShoppingCart } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import type { Producto } from "../../interfaces/productos";
import { avisoBreve } from "../../utils/alertas";
import { formatearPrecio } from "../../utils/formateador";
import Imagen from "../shared/FotoPlaceholder";

// Tarjeta de producto de la tienda (Home y /tienda)
const CardProducto = ({ producto }: { producto: Producto }) => {
  const { carrito, agregarAlCarrito } = useAppContext();
  const enCarrito = carrito.find((item) => item._id === producto._id);
  const sinStock = producto.stock === 0;
  const llegoAlMaximo = enCarrito !== undefined && enCarrito.cantidad >= producto.stock;

  const agregar = () => {
    agregarAlCarrito(producto);
    avisoBreve(`${producto.nombre} agregado al carrito`);
  };

  return (
    <article className="tarjeta flex flex-col p-3">
      <div className="relative">
        <Imagen src={producto.imagen} alt={producto.nombre} className="aspect-square w-full rounded-xl" textoAlternativo="Foto del producto" />
        <span className="insignia absolute top-2 left-2 border-borde bg-fondo/80 text-zinc-300">{producto.categoria}</span>
      </div>
      <div className="flex grow flex-col px-1 pt-4">
        <h3 className="font-sans text-base font-semibold tracking-normal text-white normal-case">{producto.nombre}</h3>
        <p className="mt-1 line-clamp-2 grow text-sm text-texto-suave">{producto.descripcion}</p>
        <div className="mt-3 flex items-center justify-between">
          <p className="font-bold text-lima">{formatearPrecio(producto.precio)}</p>
          {!sinStock && producto.stock <= 5 && <p className="text-xs text-amber-300">Quedan {producto.stock}</p>}
        </div>
        {sinStock ? (
          <button type="button" disabled className="btn-secundario mt-3 w-full">
            Sin stock
          </button>
        ) : enCarrito ? (
          <button type="button" onClick={agregar} disabled={llegoAlMaximo} className="btn-secundario mt-3 w-full border-lima/50 text-lima">
            <LuCheck aria-hidden="true" /> En el carrito ({enCarrito.cantidad}){!llegoAlMaximo && " · Sumar"}
          </button>
        ) : (
          <button type="button" onClick={agregar} className="btn-primario mt-3 w-full">
            <LuShoppingCart aria-hidden="true" /> Agregar al carrito
          </button>
        )}
      </div>
    </article>
  );
};

export default CardProducto;
