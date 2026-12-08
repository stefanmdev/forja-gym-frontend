import { useEffect, useState } from "react";
import { useAppContext } from "../../context/AppContext";
import { obtenerMensajeError } from "../../helpers/api";
import { listarClases } from "../../helpers/queriesClases";
import { cancelarReserva, obtenerMisReservas, reservarClase } from "../../helpers/queriesReservas";
import type { Clase, ListadoClases } from "../../interfaces/clases";
import type { ListadoReservas } from "../../interfaces/reservas";
import { alertaError, avisoBreve, confirmarAccion } from "../../utils/alertas";
import { desdeFechaISO, fechaHoy, formatearFechaCorta, sumarDias } from "../../utils/formateador";
import { NOMBRES_PLAN, planActivo } from "../../utils/planes";
import FilaClase from "../services/FilaClase";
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
  const { usuario } = useAppContext();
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

  // Clases del día elegido (GET /api/clases, ya implementado) y mis reservas (⏳ GET /api/reservas, pendiente).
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

      {/* Selector de día */}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Elegir día">
        {dias.map((dia) => {
          const nombreDia = formatearFechaCorta(dia).split(" ")[0];
          const numeroDia = desdeFechaISO(dia).getDate();
          const activo = dia === diaElegido;
          return (
            <button
              key={dia}
              type="button"
              onClick={() => elegirDia(dia)}
              aria-pressed={activo}
              className={`flex w-16 shrink-0 flex-col items-center rounded-xl border py-2 transition-colors ${
                activo ? "border-lima bg-lima text-fondo" : "border-borde text-zinc-200 hover:border-zinc-500"
              }`}
            >
              <span className="text-xs font-semibold">{nombreDia}</span>
              <span className="font-titulo text-2xl font-bold">{numeroDia}</span>
            </button>
          );
        })}
      </div>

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

        <aside className="tarjeta p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl text-white">Mis reservas</h2>
            <span className="flex size-7 items-center justify-center rounded-full bg-superficie-2 text-xs font-bold">{misReservas.length}</span>
          </div>
          {usuario && (
            <p className="mt-1 text-sm text-texto-suave">
              {NOMBRES_PLAN[usuario.plan]} · {planActivo(usuario.planVigenteHasta) ? "plan activo" : "plan sin pagar"}. El plan no
              limita las reservas.
            </p>
          )}
          {errorReservas ? (
            <p className="mt-4 border-t border-borde pt-4 text-sm text-red-400">{errorReservas}</p>
          ) : misReservas.length === 0 ? (
            <p className="mt-4 border-t border-borde pt-4 text-sm text-texto-suave">Todavía no tenés reservas próximas.</p>
          ) : (
            <ul className="mt-4 divide-y divide-borde border-t border-borde">
              {misReservas.map((clase) => (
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
                    onClick={() => cancelar(clase)}
                    className="text-sm font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
};

export default Reservas;
