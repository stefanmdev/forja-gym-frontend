import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { LuPencil, LuPlus, LuSearch, LuTrash2 } from "react-icons/lu";
import { obtenerMensajeError } from "../../../helpers/api";
import { borrarClase, listarClases } from "../../../helpers/queriesClases";
import { listarServicios } from "../../../helpers/queriesServicios";
import type { Clase, ListadoClases } from "../../../interfaces/clases";
import type { ListadoServicios, Servicio } from "../../../interfaces/servicios";
import { alertaError, avisoBreve, confirmarAccion } from "../../../utils/alertas";
import { fechaHoy, formatearFechaCorta } from "../../../utils/formateador";
import { Cargando, MensajeError, SinResultados } from "../../shared/Estados";
import Modal from "../../shared/Modal";
import Paginacion from "../../shared/Paginacion";
import FormularioClase from "./FormularioClase";

const CLASES_POR_PAGINA = 7;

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

// CRUD de clases con la API real (/api/clases). Muestra las clases desde hoy.
const AdminClases = () => {
  const [parametros] = useSearchParams();
  const [listado, setListado] = useState<ListadoClases | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [textoBuscador, setTextoBuscador] = useState("");
  const [servicio, setServicio] = useState("");
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [errorServicios, setErrorServicios] = useState("");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);
  const [edicion, setEdicion] = useState<Clase | "nueva" | null>(parametros.get("nuevo") === "1" ? "nueva" : null);

  useEffect(() => {
    let vigente = true;
    const cargarClases = async () => {
      try {
        const respuesta = await listarClases({
          desde: fechaHoy(),
          servicio: servicio || undefined,
          termino: textoBuscador.trim(),
          pagina,
          limite: CLASES_POR_PAGINA,
        });
        if (!vigente) return;
        if (respuesta?.ok) {
          setListado(await respuesta.json());
          setError("");
        } else {
          setError(await obtenerMensajeError(respuesta, "No se pudieron cargar las clases"));
        }
      } catch (errorCarga) {
        console.error(errorCarga);
        if (vigente) setError("No se pudieron cargar las clases. Intentá nuevamente.");
      } finally {
        if (vigente) setCargando(false);
      }
    };
    void cargarClases();
    return () => {
      vigente = false;
    };
  }, [textoBuscador, servicio, pagina, recarga]);

  const recargar = () => {
    setCargando(true);
    setRecarga((valor) => valor + 1);
  };

  useEffect(() => {
    let vigente = true;
    const cargarServicios = async () => {
      try {
        const respuesta = await listarServicios({ limite: 100 });
        if (!vigente) return;
        if (respuesta?.ok) {
          const datos: ListadoServicios = await respuesta.json();
          if (vigente) {
            setServicios(datos.servicios);
            setErrorServicios("");
          }
        } else {
          setErrorServicios(await obtenerMensajeError(respuesta, "No se pudieron cargar los servicios para filtrar"));
        }
      } catch (errorCarga) {
        console.error(errorCarga);
        if (vigente) setErrorServicios("No se pudieron cargar los servicios para filtrar.");
      }
    };
    void cargarServicios();
    return () => {
      vigente = false;
    };
  }, []);

  const borrar = async (clase: Clase) => {
    const confirmado = await confirmarAccion(
      "¿Borrar la clase?",
      `${clase.servicio.nombre} del ${formatearFechaCorta(clase.fecha)} a las ${clase.horario}. No se puede deshacer.`,
      "Sí, borrar",
    );
    if (!confirmado) return;
    const respuesta = await borrarClase(clase._id);
    if (respuesta?.ok) {
      avisoBreve("Clase borrada");
      if (listado?.clases.length === 1 && pagina > 1) {
        setCargando(true);
        setPagina(pagina - 1);
      } else {
        recargar();
      }
      return;
    }
    // 409: la clase tiene inscriptos
    alertaError("No se pudo borrar", await obtenerMensajeError(respuesta, "Probá de nuevo"));
  };

  return (
    <div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative w-full md:w-[22.5rem]">
            <LuSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar por servicio o profe"
              value={textoBuscador}
              onChange={(evento) => {
                setCargando(true);
                setTextoBuscador(evento.target.value);
                setPagina(1);
              }}
              placeholder="Buscar por servicio o profe"
              className="campo pl-9"
            />
          </div>
          <select
            aria-label="Filtrar por servicio"
            className="campo md:w-48"
            value={servicio}
            onChange={(evento) => {
              setCargando(true);
              setServicio(evento.target.value);
              setPagina(1);
            }}
          >
            <option value="">Todos los servicios</option>
            {servicios.map((item) => (
              <option key={item._id} value={item._id}>
                {item.nombre}
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={() => setEdicion("nueva")} className="btn-primario">
          <LuPlus aria-hidden="true" /> Nueva clase
        </button>
      </div>
      {errorServicios && <p role="alert" className="mt-2 text-sm text-red-400">{errorServicios}</p>}

      <div className="mt-6">
        {cargando ? (
          <Cargando texto="Cargando clases..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={recargar} />
        ) : !listado || listado.clases.length === 0 ? (
          <SinResultados titulo="No hay clases con esos filtros">Creá una con el botón «Nueva clase».</SinResultados>
        ) : (
          <div className="tarjeta overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm whitespace-nowrap">
                <thead className="border-b border-borde text-xs tracking-wider text-texto-suave uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Fecha</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Hora</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Servicio</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Profesor/a</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Cupo</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Inscriptos</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {listado.clases.map((clase) => {
                    return (
                      <tr key={clase._id}>
                        <td className="px-4 py-3 text-zinc-200">{formatearFechaCorta(clase.fecha)}</td>
                        <td className="px-4 py-3 font-semibold text-white">{clase.horario}</td>
                        <td className="px-4 py-3 text-white">{clase.servicio.nombre}</td>
                        <td className="px-4 py-3 text-zinc-300">Prof. {clase.profesor}</td>
                        <td className="px-4 py-3">
                          <BarraCupo inscriptos={clase.cantidadInscriptos} cupo={clase.cupoMaximo} />
                        </td>
                        <td className="px-4 py-3 font-semibold text-lima">Ver {clase.cantidadInscriptos}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" className="btn-icono" onClick={() => setEdicion(clase)} aria-label={`Editar ${clase.servicio.nombre} de las ${clase.horario}`}>
                              <LuPencil aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="btn-icono border-red-500/40 text-red-400 hover:border-red-500 hover:text-red-300"
                              onClick={() => borrar(clase)}
                              aria-label={`Borrar ${clase.servicio.nombre} de las ${clase.horario}`}
                            >
                              <LuTrash2 aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borde px-4 py-3">
              <p className="text-sm text-texto-suave">Página {listado.paginaActual} de {listado.totalPaginas}</p>
              <Paginacion
                paginaActual={listado.paginaActual}
                totalPaginas={listado.totalPaginas}
                alCambiarPagina={(nueva) => {
                  setCargando(true);
                  setPagina(nueva);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {edicion && (
        <Modal titulo={edicion === "nueva" ? "NUEVA CLASE" : "EDITAR CLASE"} alCerrar={() => setEdicion(null)}>
          <FormularioClase
            key={edicion === "nueva" ? "nueva" : edicion._id}
            clase={edicion === "nueva" ? undefined : edicion}
            alGuardar={() => {
              setEdicion(null);
              recargar();
            }}
            alCancelar={() => setEdicion(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default AdminClases;
