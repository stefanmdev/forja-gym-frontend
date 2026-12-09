import { LuCheck } from "react-icons/lu";
import type { Clase } from "../../interfaces/clases";
import { claseYaEmpezo } from "../../utils/formateador";

interface FilaClaseProps {
  clase: Clase;
  reservada: boolean;
  procesando: boolean;
  alReservar: (clase: Clase) => void;
  alCancelar: (clase: Clase) => void;
}

// Una clase del día en la página de reservas, con su cupo y el botón que corresponde
const FilaClase = ({ clase, reservada, procesando, alReservar, alCancelar }: FilaClaseProps) => {
  const lugaresLibres = clase.cupoMaximo - clase.cantidadInscriptos;
  const completa = lugaresLibres <= 0;
  const empezo = claseYaEmpezo(clase.fecha, clase.horario);
  const porcentaje = Math.min(100, (clase.cantidadInscriptos / clase.cupoMaximo) * 100);

  return (
    <li className={`tarjeta flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:gap-6 sm:p-5 ${empezo ? "opacity-60" : ""}`}>
      <p className="w-20 font-titulo text-4xl font-bold text-white">{clase.horario}</p>
      <div className="min-w-0 grow">
        <h3 className="font-sans text-lg font-semibold tracking-normal text-white normal-case">{clase.servicio.nombre}</h3>
        <p className="text-sm text-texto-suave">Prof. {clase.profesor}</p>
        <div className="mt-2 flex items-center gap-3">
          <div
            className="h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-superficie-2"
            role="progressbar"
            aria-valuenow={clase.cantidadInscriptos}
            aria-valuemin={0}
            aria-valuemax={clase.cupoMaximo}
            aria-label="Lugares ocupados"
          >
            <div className={`h-full rounded-full ${completa ? "bg-red-500" : "bg-lima"}`} style={{ width: `${porcentaje}%` }} />
          </div>
          <p className="shrink-0 text-xs text-texto-suave">
            {completa ? "Sin lugares libres" : `${lugaresLibres} de ${clase.cupoMaximo} lugares libres`}
          </p>
        </div>
      </div>

      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
        {empezo ? (
          <span className="insignia border-borde text-texto-suave">{reservada ? "Ya empezó · Reservada" : "Ya empezó"}</span>
        ) : reservada ? (
          <>
            <span className="insignia border-lima/40 bg-lima/10 text-lima">
              <LuCheck aria-hidden="true" /> Reservada
            </span>
            <button type="button" disabled={procesando} onClick={() => alCancelar(clase)} className="btn-peligro px-4 py-2">
              Cancelar
            </button>
          </>
        ) : completa ? (
          <>
            <span className="insignia border-red-500/40 bg-red-500/10 text-red-400">Completa</span>
            <button type="button" disabled className="btn-secundario px-4 py-2">
              Sin cupo
            </button>
          </>
        ) : (
          <button type="button" disabled={procesando} onClick={() => alReservar(clase)} className="btn-primario px-5 py-2">
            Reservar
          </button>
        )}
      </div>
    </li>
  );
};

export default FilaClase;
