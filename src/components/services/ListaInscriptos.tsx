import { useEffect, useState } from "react";
import { obtenerMensajeError } from "../../helpers/api";
import { obtenerInscriptos } from "../../helpers/queriesClases";
import type { Clase, Inscripto } from "../../interfaces/clases";
import { Cargando, MensajeError } from "../shared/Estados";

// Contenido del modal "Inscriptos": se piden al abrirlo (GET /api/clases/:id/inscriptos, solo admin)
const ListaInscriptos = ({ clase }: { clase: Clase }) => {
  const [inscriptos, setInscriptos] = useState<Inscripto[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    const cargarInscriptos = async () => {
      const respuesta = await obtenerInscriptos(clase._id);
      if (!vigente) return;
      if (respuesta?.ok) {
        const datos: { inscriptos: Inscripto[] } = await respuesta.json();
        setInscriptos(datos.inscriptos);
      } else {
        setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los inscriptos"));
      }
    };
    cargarInscriptos();
    return () => {
      vigente = false;
    };
  }, [clase._id]);

  if (error) return <MensajeError mensaje={error} />;
  if (!inscriptos) return <Cargando texto="Cargando inscriptos..." />;
  if (inscriptos.length === 0) return <p className="text-sm text-texto-suave">Todavía no hay inscriptos en esta clase.</p>;
  return (
    <ul className="divide-y divide-borde">
      {inscriptos.map((inscripto) => (
        <li key={inscripto._id} className="py-3 text-sm">
          <p className="font-semibold text-white">
            {inscripto.nombre} {inscripto.apellido}
          </p>
          <p className="break-all text-texto-suave">
            {inscripto.email} · {inscripto.telefono}
          </p>
        </li>
      ))}
    </ul>
  );
};

export default ListaInscriptos;
