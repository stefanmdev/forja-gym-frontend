import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { LuInfo, LuPlus } from "react-icons/lu";
import { obtenerMensajeError } from "../../../helpers/api";
import { borrarServicio, listarServicios } from "../../../helpers/queriesServicios";
import type { ListadoServicios, Servicio } from "../../../interfaces/servicios";
import { alertaError, avisoBreve, confirmarAccion } from "../../../utils/alertas";
import CardServicio from "../../services/CardServicio";
import BotonesAccion from "../../shared/BotonesAccion";
import Buscador from "../../shared/Buscador";
import { Cargando, MensajeError, SinResultados } from "../../shared/Estados";
import Modal from "../../shared/Modal";
import Paginacion from "../../shared/Paginacion";
import FormularioServicio from "./FormularioServicio";

const SERVICIOS_POR_PAGINA = 9;

const AdminServicios = () => {
  const [parametros, setParametros] = useSearchParams();
  const [listado, setListado] = useState<ListadoServicios | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [termino, setTermino] = useState("");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);
  // null: modal cerrado; "nuevo": crear; un servicio: editarlo. ?nuevo=1 lo abre desde accesos rápidos
  const [edicion, setEdicion] = useState<Servicio | "nuevo" | null>(parametros.get("nuevo") === "1" ? "nuevo" : null);

  // Cierra el modal y quita ?nuevo=1 de la URL: si no, al recargar la página se vuelve a abrir
  const cerrarModal = () => {
    setEdicion(null);
    if (parametros.has("nuevo")) setParametros({}, { replace: true });
  };

  useEffect(() => {
    let vigente = true;
    const cargarServicios = async () => {
      const respuesta = await listarServicios({ termino, pagina, limite: SERVICIOS_POR_PAGINA });
      if (!vigente) return;
      if (respuesta?.ok) {
        setListado(await respuesta.json());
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
  }, [termino, pagina, recarga]);

  const recargar = () => {
    setCargando(true);
    setRecarga((valor) => valor + 1);
  };

  const buscar = (nuevoTermino: string) => {
    if (nuevoTermino === termino && pagina === 1) return;
    setCargando(true);
    setTermino(nuevoTermino);
    setPagina(1);
  };

  const borrar = async (servicio: Servicio) => {
    const confirmado = await confirmarAccion(
      "¿Borrar el servicio?",
      `"${servicio.nombre}" se va a quitar del catálogo y de la Home. No se puede deshacer.`,
      "Sí, borrar",
    );
    if (!confirmado) return;

    const respuesta = await borrarServicio(servicio._id);
    if (respuesta?.ok) {
      avisoBreve("Servicio borrado");
      // Si era el último de la página, retrocede a la anterior
      if (listado?.servicios.length === 1 && pagina > 1) {
        setCargando(true);
        setPagina(pagina - 1);
      } else {
        recargar();
      }
      return;
    }
    alertaError("No se pudo borrar", await obtenerMensajeError(respuesta, "Probá de nuevo"));
  };

  const alGuardar = () => {
    cerrarModal();
    recargar();
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Buscador etiqueta="Buscar servicios" placeholder="Buscar servicios" alBuscar={buscar} className="w-full max-w-md" />
        <button type="button" onClick={() => setEdicion("nuevo")} className="btn-primario">
          <LuPlus aria-hidden="true" /> Nuevo servicio
        </button>
      </div>

      <p className="mt-5 flex items-center gap-2 rounded-xl border border-lima/30 bg-lima/5 px-4 py-3 text-sm text-zinc-300">
        <LuInfo className="shrink-0 text-lima" aria-hidden="true" />
        Estos servicios son los que se muestran en la Home. La imagen se sube a Cloudinary desde el formulario.
      </p>

      <div className="mt-6">
        {cargando ? (
          <Cargando texto="Cargando servicios..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={recargar} />
        ) : !listado || listado.servicios.length === 0 ? (
          <SinResultados titulo="No hay servicios">
            {termino ? "Probá con otro término de búsqueda." : "Creá el primero con el botón «Nuevo servicio»."}
          </SinResultados>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {listado.servicios.map((servicio) => (
                <CardServicio key={servicio._id} servicio={servicio}>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    {servicio.visibleEnHome ? (
                      <span className="insignia border-lima/40 bg-lima/10 text-lima">Visible en la Home</span>
                    ) : (
                      <span className="insignia border-borde text-texto-suave">Oculto en la Home</span>
                    )}
                    <BotonesAccion
                      etiquetaEditar={`Editar ${servicio.nombre}`}
                      etiquetaBorrar={`Borrar ${servicio.nombre}`}
                      alEditar={() => setEdicion(servicio)}
                      alBorrar={() => borrar(servicio)}
                    />
                  </div>
                </CardServicio>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-texto-suave">
                {listado.cantidadServicios} {listado.cantidadServicios === 1 ? "servicio" : "servicios"}
              </p>
              <Paginacion
                paginaActual={listado.paginaActual}
                totalPaginas={listado.totalPaginas}
                alCambiarPagina={(nueva) => {
                  setCargando(true);
                  setPagina(nueva);
                }}
              />
            </div>
          </>
        )}
      </div>

      {edicion && (
        <Modal titulo={edicion === "nuevo" ? "Nuevo servicio" : "Editar servicio"} alCerrar={cerrarModal}>
          <FormularioServicio
            servicio={edicion === "nuevo" ? undefined : edicion}
            alGuardar={alGuardar}
            alCancelar={cerrarModal}
          />
        </Modal>
      )}
    </div>
  );
};

export default AdminServicios;
