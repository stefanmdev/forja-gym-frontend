import { useEffect, useState } from "react";
import { obtenerMensajeError } from "../../helpers/api";
import { listarClases } from "../../helpers/queriesClases";
import { cancelarReserva, obtenerMisReservas, reservarClase } from "../../helpers/queriesReservas";
import type { Clase, ListadoClases } from "../../interfaces/clases";
import type { ListadoReservas } from "../../interfaces/reservas";
import { alertaError, avisoBreve, confirmarAccion } from "../../utils/alertas";
import { desdeFechaISO, fechaHoy, formatearFechaCorta, sumarDias } from "../../utils/formateador";
import FilaClase from "../services/FilaClase";
import MisReservas from "../services/MisReservas";
import SelectorDia from "../services/SelectorDia";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import { Cargando, MensajeError, SinResultados } from "../shared/Estados";

// Los próximos 6 días con clases (de lunes a sábado; el domingo el gym está cerrado)
const proximosDias = () => {
  const dias: string[] = [];
  let fecha = fechaHoy();
  while (dias.length < 6) {
    if (desdeFechaISO(fecha).getDay() !== 0) dias.push(fecha);
    fecha = sumarDias(fecha, 1);
  }
  return dias;
};

const Reservas = () => {
  const [dias] = useState(proximosDias);
  const [diaElegido, setDiaElegido] = useState(dias[0]);
  const [servicioElegido, setServicioElegido] = useState("");
  const [clases, setClases] = useState<Clase[]>([]);
  const [misReservas, setMisReservas] = useState<Clase[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [errorReservas, setErrorReservas] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [recarga, setRecarga] = useState(0);

  // Clases del día elegido (GET /api/clases) y mis reservas (GET /api/reservas).
  // Se cargan por separado: si fallan las reservas, las clases se siguen mostrando.
  useEffect(() => {
    let vigente = true;
    const cargarDatos = async () => {
      const [respuestaClases, respuestaReservas] = await Promise.all([
        listarClases({ fecha: diaElegido, limite: 50 }),
        obtenerMisReservas(),
      ]);
      if (!vigente) return;

      if (respuestaClases?.ok) {
        const datosClases: ListadoClases = await respuestaClases.json();
        setClases(datosClases.clases);
        setError("");
      } else {
        setError(await obtenerMensajeError(respuestaClases, "No se pudieron cargar las clases"));
      }

      if (respuestaReservas?.ok) {
        const datosReservas: ListadoReservas = await respuestaReservas.json();
        setMisReservas(datosReservas.reservas);
        setErrorReservas("");
      } else {
        setMisReservas([]);
        setErrorReservas(await obtenerMensajeError(respuestaReservas, "No se pudieron cargar tus reservas"));
      }

      setCargando(false);
    };
    cargarDatos();
    return () => {
      vigente = false;
    };
  }, [diaElegido, recarga]);

  const elegirDia = (dia: string) => {
    if (dia === diaElegido) return;
    setCargando(true);
    setServicioElegido("");
    setDiaElegido(dia);
  };

  const recargar = () => setRecarga(recarga + 1);

  const reservar = async (clase: Clase) => {
    setProcesando(true);
    const respuesta = await reservarClase(clase._id);
    setProcesando(false);
    if (respuesta?.ok) {
      avisoBreve(`Reservaste ${clase.servicio.nombre} a las ${clase.horario}`);
    } else {
      alertaError("No pudimos reservar la clase", await obtenerMensajeError(respuesta, "Probá de nuevo"));
    }
    // Siempre se recarga: si la clase se llenó mientras tanto, se ve el cupo real
    recargar();
  };

  const cancelar = async (clase: Clase) => {
    const confirmado = await confirmarAccion(
      "¿Cancelar la reserva?",
      `${clase.servicio.nombre} · ${formatearFechaCorta(clase.fecha)} · ${clase.horario}`,
      "Sí, cancelar",
    );
    if (!confirmado) return;
    setProcesando(true);
    const respuesta = await cancelarReserva(clase._id);
    setProcesando(false);
    if (respuesta?.ok) avisoBreve("Reserva cancelada");
    else alertaError("No pudimos cancelar la reserva", await obtenerMensajeError(respuesta, "Probá de nuevo"));
    recargar();
  };

  const idsReservadas = new Set(misReservas.map((clase) => clase._id));
  // Los filtros por servicio salen de las clases del día
  const serviciosDelDia = [...new Map(clases.map((clase) => [clase.servicio._id, clase.servicio])).values()];
  const clasesVisibles = servicioElegido ? clases.filter((clase) => clase.servicio._id === servicioElegido) : clases;

  const claseChip = (activo: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
      activo ? "border-lima bg-lima text-fondo" : "border-borde text-zinc-300 hover:border-zinc-500"
    }`;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <EncabezadoSeccion
        nivel="h1"
        etiqueta="Reservas"
        titulo="Reservá tu clase"
        descripcion="Elegí el día y anotate. Podés cancelar desde Mis reservas antes de que empiece."
      />

      <SelectorDia dias={dias} diaElegido={diaElegido} alElegir={elegirDia} />

      {serviciosDelDia.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por servicio">
          <button type="button" className={claseChip(servicioElegido === "")} onClick={() => setServicioElegido("")}>
            Todas
          </button>
          {serviciosDelDia.map((servicio) => (
            <button key={servicio._id} type="button" className={claseChip(servicioElegido === servicio._id)} onClick={() => setServicioElegido(servicio._id)}>
              {servicio.nombre}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {cargando ? (
            <Cargando texto="Cargando clases..." />
          ) : error ? (
            <MensajeError
              mensaje={error}
              alReintentar={() => {
                setCargando(true);
                recargar();
              }}
            />
          ) : clasesVisibles.length === 0 ? (
            <SinResultados titulo="No hay clases para este día">Probá con otro día de la semana.</SinResultados>
          ) : (
            <ul className="space-y-3">
              {clasesVisibles.map((clase) => (
                <FilaClase
                  key={clase._id}
                  clase={clase}
                  reservada={idsReservadas.has(clase._id)}
                  procesando={procesando}
                  alReservar={reservar}
                  alCancelar={cancelar}
                />
              ))}
            </ul>
          )}
        </div>

        <MisReservas reservas={misReservas} error={errorReservas} procesando={procesando} alCancelar={cancelar} />
      </div>
    </section>
  );
};

export default Reservas;
