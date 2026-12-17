import { LuPencil, LuTrash2 } from "react-icons/lu";

interface BotonesAccionProps {
  // Textos para los lectores de pantalla: los botones solo tienen un ícono
  etiquetaEditar: string;
  etiquetaBorrar: string;
  alEditar: () => void;
  alBorrar: () => void;
  borrarDeshabilitado?: boolean;
}

// Botones de editar y borrar que se repiten en todos los listados de administración
const BotonesAccion = ({ etiquetaEditar, etiquetaBorrar, alEditar, alBorrar, borrarDeshabilitado = false }: BotonesAccionProps) => (
  <div className="flex justify-end gap-2">
    <button type="button" className="btn-icono" onClick={alEditar} aria-label={etiquetaEditar}>
      <LuPencil aria-hidden="true" />
    </button>
    <button
      type="button"
      className="btn-icono border-red-500/40 text-red-400 hover:border-red-500 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
      onClick={alBorrar}
      disabled={borrarDeshabilitado}
      aria-label={etiquetaBorrar}
    >
      <LuTrash2 aria-hidden="true" />
    </button>
  </div>
);

export default BotonesAccion;
