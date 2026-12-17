import { LuStar } from "react-icons/lu";
import type { Producto } from "../../interfaces/productos";
import { formatearPrecio } from "../../utils/formateador";
import BotonesAccion from "../shared/BotonesAccion";
import Imagen from "../shared/FotoPlaceholder";
import Interruptor from "../shared/Interruptor";

interface FilaProductoProps {
  producto: Producto;
  // true mientras se guarda el cambio de activo u oculto
  cambiando: boolean;
  alCambiarActivo: (producto: Producto) => void;
  alEditar: (producto: Producto) => void;
  alBorrar: (producto: Producto) => void;
}

// Una fila de la tabla de administración de productos
const FilaProducto = ({ producto, cambiando, alCambiarActivo, alEditar, alBorrar }: FilaProductoProps) => (
  <tr>
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <Imagen src={producto.imagen} alt="" className="size-11 shrink-0 rounded-lg" textoAlternativo="" />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold text-white">
            {producto.nombre}
            {producto.destacado && <LuStar className="text-lima" role="img" aria-label="Destacado" />}
          </p>
          <p className="max-w-64 truncate text-xs text-texto-suave">{producto.descripcion}</p>
        </div>
      </div>
    </td>
    <td className="px-4 py-3 text-zinc-300">{producto.categoria}</td>
    <td className="px-4 py-3 font-semibold text-white">{formatearPrecio(producto.precio)}</td>
    <td className={`px-4 py-3 ${producto.stock === 0 ? "font-semibold text-red-400" : "text-zinc-300"}`}>{producto.stock}</td>
    <td className="px-4 py-3">
      <Interruptor
        etiqueta={producto.activo ? "Activo" : "Oculto"}
        checked={producto.activo}
        aria-label={`Mostrar ${producto.nombre} en la tienda`}
        disabled={cambiando}
        onChange={() => alCambiarActivo(producto)}
      />
    </td>
    <td className="px-4 py-3">
      <BotonesAccion
        etiquetaEditar={`Editar ${producto.nombre}`}
        etiquetaBorrar={`Eliminar ${producto.nombre}`}
        alEditar={() => alEditar(producto)}
        alBorrar={() => alBorrar(producto)}
      />
    </td>
  </tr>
);

export default FilaProducto;
