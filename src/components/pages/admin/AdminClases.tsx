import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { LuPlus } from "react-icons/lu";
import { obtenerMensajeError } from "../../../helpers/api";
import { borrarClase, listarClases } from "../../../helpers/queriesClases";
import { listarServicios } from "../../../helpers/queriesServicios";
import type { Clase, ListadoClases } from "../../../interfaces/clases";
import type { ListadoServicios, Servicio } from "../../../interfaces/servicios";
import { alertaError, avisoBreve, confirmarAccion } from "../../../utils/alertas";
import { fechaHoy, formatearFechaCorta } from "../../../utils/formateador";
import FilaClaseAdmin from "../../services/FilaClaseAdmin";
import ListaInscriptos from "../../services/ListaInscriptos";
import Buscador from "../../shared/Buscador";
import { Cargando, MensajeError, SinResultados } from "../../shared/Estados";
import Modal from "../../shared/Modal";
import Paginacion from "../../shared/Paginacion";
import FormularioClase from "./FormularioClase";

const CLASES_POR_PAGINA = 7;

// CRUD de clases con la API real (/api/clases). Muestra las clases desde hoy.
const AdminClases = () => {
  const [parametros, setParametros] = useSearchParams();
  const [listado, setListado] = useState<ListadoClases | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [termino, setTermino] = useState("");
  const [servicio, setServicio] = useState("");
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [errorServicios, setErrorServicios] = useState("");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);
  const [edicion, setEdicion] = useState<Clase | "nueva" | null>(parametros.get("nuevo") === "1" ? "nueva" : null);

  // Clase cuyos inscriptos se están viendo (null: modal cerrado)
  const [inscriptosDe, setInscriptosDe] = useState<Clase | null>(null);

  // Cierra el modal y quita ?nuevo=1 de la URL: si no, al recargar la página se vuelve a abrir
  const cerrarModal = () => {
    setEdicion(null);
    if (parametros.has("nuevo")) setParametros({}, { replace: true });
  };

  useEffect(() => {
    let vigente = true;
    const cargarClases = async () => {
      const respuesta = await listarClases({
        desde: fechaHoy(),
        servicio: servicio || undefined,
        termino,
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
      setCargando(false);
    };
    cargarClases();
    return () => {
      vigente = false;
    };
  }, [termino, servicio, pagina, recarga]);

  const recargar = () => {
    setCargando(true);
    setRecarga((valor) => valor + 1);
  };

  useEffect(() => {
    let vigente = true;
    const cargarServicios = async () => {
      const respuesta = await listarServicios({ limite: 100 });
      if (!vigente) return;
      if (respuesta?.ok) {
        const datos: ListadoServicios = await respuesta.json();
        setServicios(datos.servicios);
        setErrorServicios("");
      } else {
        setErrorServicios(await obtenerMensajeError(respuesta, "No se pudieron cargar los servicios para filtrar"));
      }
    };
    cargarServicios();
    return () => {
      vigente = false;
    };
  }, []);

  const buscar = (nuevoTermino: string) => {
    if (nuevoTermino === termino && pagina === 1) return;
    setCargando(true);
    setTermino(nuevoTermino);
    setPagina(1);
  };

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
          <Buscador etiqueta="Buscar por servicio o profe" placeholder="Buscar por servicio o profe" alBuscar={buscar} anchoCampo="md:w-72" />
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
                  {listado.clases.map((clase) => (
                    <FilaClaseAdmin key={clase._id} clase={clase} alVerInscriptos={setInscriptosDe} alEditar={setEdicion} alBorrar={borrar} />
                  ))}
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
        <Modal titulo={edicion === "nueva" ? "Nueva clase" : "Editar clase"} alCerrar={cerrarModal}>
          <FormularioClase
            key={edicion === "nueva" ? "nueva" : edicion._id}
            clase={edicion === "nueva" ? undefined : edicion}
            alGuardar={() => {
              cerrarModal();
              recargar();
            }}
            alCancelar={cerrarModal}
          />
        </Modal>
      )}

      {inscriptosDe && (
        <Modal titulo={`Inscriptos · ${inscriptosDe.servicio.nombre} ${inscriptosDe.horario}`} alCerrar={() => setInscriptosDe(null)}>
          <ListaInscriptos clase={inscriptosDe} />
        </Modal>
      )}
    </div>
  );
};

export default AdminClases;
