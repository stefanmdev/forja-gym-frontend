import type { Clase } from "../../interfaces/clases";
import { claseYaEmpezo, formatearFechaCorta } from "../../utils/formateador";
import BotonesAccion from "../shared/BotonesAccion";

// Barra del cupo ocupado: lima normal, roja cuando está completa
const BarraCupo = ({ inscriptos, cupo }: { inscriptos: number; cupo: number }) => {
  const porcentaje = Math.min(100, Math.round((inscriptos / cupo) * 100));
  const color = porcentaje >= 100 ? "bg-red-500" : "bg-lima";
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-superficie-2" aria-hidden="true">
        <div className={`h-full ${color}`} style={{ width: `${porcentaje}%` }} />
      </div>
      <span className="text-zinc-300">{inscriptos} / {cupo}</span>
    </div>
  );
};

interface FilaClaseAdminProps {
  clase: Clase;
  alVerInscriptos: (clase: Clase) => void;
  alEditar: (clase: Clase) => void;
  alBorrar: (clase: Clase) => void;
}

// Una fila de la tabla de administración de clases (FilaClase es la de la página de reservas)
const FilaClaseAdmin = ({ clase, alVerInscriptos, alEditar, alBorrar }: FilaClaseAdminProps) => {
  // Las clases que ya empezaron no se editan ni se borran (el backend también lo impide)
  const empezo = claseYaEmpezo(clase.fecha, clase.horario);

  return (
    <tr className={empezo ? "opacity-60" : ""}>
      <td className="px-4 py-3 text-zinc-200">{formatearFechaCorta(clase.fecha)}</td>
      <td className="px-4 py-3 font-semibold text-white">{clase.horario}</td>
      <td className="px-4 py-3 text-white">{clase.servicio.nombre}</td>
      <td className="px-4 py-3 text-zinc-300">Prof. {clase.profesor}</td>
      <td className="px-4 py-3">
        <BarraCupo inscriptos={clase.cantidadInscriptos} cupo={clase.cupoMaximo} />
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          className="font-semibold text-lima hover:underline"
          onClick={() => alVerInscriptos(clase)}
          aria-label={`Ver los ${clase.cantidadInscriptos} inscriptos de ${clase.servicio.nombre} de las ${clase.horario}`}
        >
          Ver {clase.cantidadInscriptos}
        </button>
      </td>
      <td className="px-4 py-3">
        {empezo ? (
          <p className="text-right">
            <span className="insignia border-borde text-texto-suave">Ya empezó</span>
          </p>
        ) : (
          <BotonesAccion
            etiquetaEditar={`Editar ${clase.servicio.nombre} de las ${clase.horario}`}
            etiquetaBorrar={`Borrar ${clase.servicio.nombre} de las ${clase.horario}`}
            alEditar={() => alEditar(clase)}
            alBorrar={() => alBorrar(clase)}
          />
        )}
      </td>
    </tr>
  );
};

export default FilaClaseAdmin;
