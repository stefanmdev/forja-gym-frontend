import { useAppContext } from "../../context/AppContext";
import type { Clase } from "../../interfaces/clases";
import { formatearFechaCorta } from "../../utils/formateador";
import { NOMBRES_PLAN, planActivo } from "../../utils/planes";

interface MisReservasProps {
  reservas: Clase[];
  error: string;
  // true mientras se guarda una reserva o una cancelación
  procesando: boolean;
  alCancelar: (clase: Clase) => void;
}

// Panel lateral de la página de reservas: las próximas clases del usuario y el estado de su plan
const MisReservas = ({ reservas, error, procesando, alCancelar }: MisReservasProps) => {
  const { usuario } = useAppContext();

  return (
    <aside className="tarjeta p-5 lg:sticky lg:top-24">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-white">Mis reservas</h2>
        <span className="flex size-7 items-center justify-center rounded-full bg-superficie-2 text-xs font-bold">{reservas.length}</span>
      </div>
      {usuario && (
        <p className="mt-1 text-sm text-texto-suave">
          {NOMBRES_PLAN[usuario.plan]} · {planActivo(usuario.planVigenteHasta) ? "plan activo" : "plan sin pagar"}. El plan no
          limita las reservas.
        </p>
      )}
      {error ? (
        <p className="mt-4 border-t border-borde pt-4 text-sm text-red-400">{error}</p>
      ) : reservas.length === 0 ? (
        <p className="mt-4 border-t border-borde pt-4 text-sm text-texto-suave">Todavía no tenés reservas próximas.</p>
      ) : (
        <ul className="mt-4 divide-y divide-borde border-t border-borde">
          {reservas.map((clase) => (
            <li key={clase._id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-semibold text-white">{clase.servicio.nombre}</p>
                <p className="text-xs text-texto-suave">
                  {formatearFechaCorta(clase.fecha)} · {clase.horario}
                </p>
              </div>
              <button
                type="button"
                disabled={procesando}
                onClick={() => alCancelar(clase)}
                className="text-sm font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
              >
                Cancelar
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};

export default MisReservas;
