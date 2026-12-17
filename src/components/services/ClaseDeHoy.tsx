import { useState } from "react";
import { obtenerMensajeError } from "../../helpers/api";
import { obtenerInscriptos } from "../../helpers/queriesClases";
import type { Clase, Inscripto } from "../../interfaces/clases";

// Una clase de hoy con el botón para ver quiénes se anotaron (requisito de la consigna)
const ClaseDeHoy = ({ clase }: { clase: Clase }) => {
  const [inscriptos, setInscriptos] = useState<Inscripto[] | null>(null);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const completa = clase.cantidadInscriptos >= clase.cupoMaximo;
  const idLista = `inscriptos-${clase._id}`;

  const alternarInscriptos = async () => {
    setVisible(!visible);
    // Los inscriptos se piden recién la primera vez que se abre la lista
    if (visible || inscriptos) return;
    const respuesta = await obtenerInscriptos(clase._id);
    if (respuesta?.ok) {
      const datos: { inscriptos: Inscripto[] } = await respuesta.json();
      setInscriptos(datos.inscriptos);
      setError("");
    } else {
      setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los inscriptos"));
    }
  };

  return (
    <li className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="w-16 font-titulo text-3xl font-bold text-white">{clase.horario}</p>
        <div className="min-w-32 grow">
          <p className="font-semibold text-white">{clase.servicio.nombre}</p>
          <p className="text-xs text-texto-suave">Prof. {clase.profesor}</p>
        </div>
        <span className={`insignia ${completa ? "border-red-500/40 bg-red-500/10 text-red-400" : "border-borde text-zinc-300"}`}>
          {clase.cantidadInscriptos} / {clase.cupoMaximo} inscriptos
        </span>
        <button
          type="button"
          onClick={alternarInscriptos}
          className="text-sm font-semibold text-lima hover:underline"
          aria-expanded={visible}
          aria-controls={idLista}
        >
          {visible ? "Ocultar inscriptos" : "Ver inscriptos"}
        </button>
      </div>
      {visible && (
        <div id={idLista} className="mt-3">
          {error ? (
            <p role="alert" className="text-sm text-red-300">{error}</p>
          ) : !inscriptos ? (
            <p className="text-sm text-texto-suave">Cargando inscriptos...</p>
          ) : inscriptos.length === 0 ? (
            <p className="text-sm text-texto-suave">Todavía no hay inscriptos en esta clase.</p>
          ) : (
            <ul className="flex flex-wrap gap-2" aria-label={`Inscriptos de ${clase.servicio.nombre}`}>
              {inscriptos.map((inscripto) => (
                <li key={inscripto._id} className="rounded-full border border-borde px-3 py-1 text-xs text-zinc-300" title={`${inscripto.email} · ${inscripto.telefono}`}>
                  {inscripto.nombre} {inscripto.apellido}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  );
};

export default ClaseDeHoy;
