import { useEffect, useState } from "react";
import { obtenerMensajeError } from "../../helpers/api";
import { listarServicios } from "../../helpers/queriesServicios";
import type { ListadoServicios, Servicio } from "../../interfaces/servicios";
import CardServicio from "./CardServicio";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import { Cargando, MensajeError, SinResultados } from "../shared/Estados";

const SeccionServicios = () => {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;

    const cargarServicios = async () => {
      try {
        const respuesta = await listarServicios({ visibleEnHome: true });
        if (!vigente) return;

        if (!respuesta?.ok) {
          const mensaje = await obtenerMensajeError(respuesta, "No se pudieron cargar los servicios.");
          if (vigente) setError(mensaje);
          return;
        }

        const listado = (await respuesta.json()) as ListadoServicios;
        if (!vigente) return;
        setServicios(listado.servicios.filter((servicio) => servicio.visibleEnHome));
      } catch (errorCarga) {
        console.error(errorCarga);
        if (vigente) setError("No se pudieron cargar los servicios. Intentá nuevamente.");
      } finally {
        if (vigente) setCargando(false);
      }
    };

    void cargarServicios();
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const reintentar = () => {
    setCargando(true);
    setError("");
    setRecarga((valor) => valor + 1);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="titulo-servicios">
      <EncabezadoSeccion
        etiqueta="FORJA GYM"
        titulo="Nuestros servicios"
        descripcion="Todo lo que necesitás para entrenar y alcanzar tus objetivos."
      />

      <div className="mt-8">
        {cargando ? (
          <Cargando texto="Cargando servicios..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={reintentar} />
        ) : servicios.length === 0 ? (
          <SinResultados titulo="No hay servicios disponibles por el momento." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {servicios.map((servicio) => (
              <CardServicio key={servicio._id} servicio={servicio} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SeccionServicios;
