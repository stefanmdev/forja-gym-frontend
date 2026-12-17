import type { Usuario } from "../../interfaces/usuarios";
import { formatearFechaArgentina, obtenerIniciales } from "../../utils/formateador";
import { NOMBRES_PLAN, planActivo } from "../../utils/planes";
import BotonesAccion from "../shared/BotonesAccion";

interface FilaUsuarioProps {
  usuario: Usuario;
  // true si es el admin que tiene la sesión iniciada
  esActual: boolean;
  alEditar: (usuario: Usuario) => void;
  alBorrar: (usuario: Usuario) => void;
}

// Una fila de la tabla de administración de usuarios, con el estado del plan y el rol
const FilaUsuario = ({ usuario, esActual, alEditar, alBorrar }: FilaUsuarioProps) => {
  const pagado = planActivo(usuario.planVigenteHasta);
  const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`;

  return (
    <tr>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-superficie-2 text-xs font-bold text-lima" aria-hidden="true">
            {obtenerIniciales(usuario.nombre, usuario.apellido)}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-white">
              {nombreCompleto} {esActual && <span className="text-xs font-normal text-texto-suave">(vos)</span>}
            </p>
            <p className="truncate text-xs text-texto-suave">{usuario.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-zinc-300">{usuario.telefono}</td>
      <td className="px-4 py-3">
        <span className={`insignia ${usuario.plan === "sin-plan" ? "border-borde text-zinc-300" : "border-lima/40 bg-lima/10 text-lima"}`}>
          {NOMBRES_PLAN[usuario.plan]}
        </span>
        {usuario.plan !== "sin-plan" && (
          <p className={`mt-1 text-xs ${pagado ? "text-texto-suave" : "text-amber-400"}`}>
            {pagado && usuario.planVigenteHasta ? `Pagado hasta ${formatearFechaArgentina(usuario.planVigenteHasta)}` : "Pago pendiente"}
          </p>
        )}
      </td>
      <td className="px-4 py-3">
        {usuario.rol === "admin" ? (
          <span className="insignia border-amber-400/40 bg-amber-400/10 text-amber-300">Admin</span>
        ) : (
          <span className="insignia border-borde text-zinc-300">Usuario</span>
        )}
      </td>
      <td className="px-4 py-3">
        {/* El backend no deja que un admin elimine su propia cuenta (403) */}
        <BotonesAccion
          etiquetaEditar={`Editar a ${nombreCompleto}`}
          etiquetaBorrar={`Eliminar a ${nombreCompleto}`}
          alEditar={() => alEditar(usuario)}
          alBorrar={() => alBorrar(usuario)}
          borrarDeshabilitado={esActual}
        />
      </td>
    </tr>
  );
};

export default FilaUsuario;
