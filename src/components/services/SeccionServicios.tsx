import { useEffect, useState } from "react";
import { obtenerMensajeError } from "../../helpers/api";
import { listarServicios } from "../../helpers/queriesServicios";
import type { ListadoServicios, Servicio } from "../../interfaces/servicios";
import CardServicio from "./CardServicio";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import { Cargando, MensajeError, SinResultados } from "../shared/Estados";

// Servicios de la página principal: los carga el admin y elige cuáles se ven acá (visibleEnHome)
const SeccionServicios = () => {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  // Al sumar 1, el useEffect vuelve a pedir los datos (botón "Reintentar")
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    const cargarServicios = async () => {
      // El backend ya filtra por visibleEnHome: no hace falta volver a filtrar acá
      const respuesta = await listarServicios({ visibleEnHome: true, limite: 6 });
      if (!vigente) return;
      if (respuesta?.ok) {
        const listado: ListadoServicios = await respuesta.json();
        setServicios(listado.servicios);
        setError("");
      } else {
        setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los servicios"));
      }
      setCargando(false);
    };
    cargarServicios();
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const reintentar = () => {
    setCargando(true);
    setError("");
    setRecarga(recarga + 1);
  };

  return (
    <section id="servicios" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <EncabezadoSeccion etiqueta="Servicios" titulo="Todo para entrenar" />
        <p className="max-w-sm text-texto-suave">Musculación, clases grupales y entrenamiento guiado para cada objetivo.</p>
      </div>

      <div className="mt-10">
        {cargando ? (
          <Cargando texto="Cargando servicios..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={reintentar} />
        ) : servicios.length === 0 ? (
          <SinResultados titulo="Todavía no hay servicios para mostrar" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
