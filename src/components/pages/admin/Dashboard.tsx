import { useEffect, useState } from "react";
import { Link } from "react-router";
import { LuCalendarDays, LuPackage, LuPlus, LuUsers } from "react-icons/lu";
import { useAppContext } from "../../../context/AppContext";
import { obtenerMensajeError } from "../../../helpers/api";
import { listarCatalogo } from "../../../helpers/queriesCatalogo";
import { listarClases, obtenerInscriptos } from "../../../helpers/queriesClases";
import { listarUsuarios } from "../../../helpers/queriesUsuarios";
import type { Clase, Inscripto, ListadoClases } from "../../../interfaces/clases";
import type { ListadoProductos } from "../../../interfaces/productos";
import type { ListadoUsuarios } from "../../../interfaces/usuarios";
import { claseYaEmpezo, fechaHoy } from "../../../utils/formateador";
import { Cargando, MensajeError } from "../../shared/Estados";

interface Resumen {
  clasesHoy: Clase[];
  usuariosRegistrados: number | null;
  productosActivos: number | null;
}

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

// Página principal del administrador (mockup 11): bienvenida, resumen y clases del día.
// La versión del sistema se muestra en el menú lateral (LayoutAdmin).
const Dashboard = () => {
  const { usuario } = useAppContext();
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    const cargarResumen = async () => {
      // Las tres consultas son independientes: se hacen en paralelo.
      // Con limite: 1 alcanza para leer el total, sin traer todos los registros.
      const [respuestaClases, respuestaUsuarios, respuestaProductos] = await Promise.all([
        listarClases({ fecha: fechaHoy(), limite: 50 }),
        listarUsuarios({ limite: 1 }),
        listarCatalogo({ limite: 1 }),
      ]);
      if (!vigente) return;
      if (!respuestaClases?.ok) {
        setError(await obtenerMensajeError(respuestaClases, "No se pudieron cargar las clases de hoy"));
        return;
      }
      const datosClases: ListadoClases = await respuestaClases.json();
      // Si falla una de las otras consultas, su tarjeta muestra "—" y el resto sigue funcionando
      const datosUsuarios: ListadoUsuarios | null = respuestaUsuarios?.ok ? await respuestaUsuarios.json() : null;
      const datosProductos: ListadoProductos | null = respuestaProductos?.ok ? await respuestaProductos.json() : null;
      if (!vigente) return;
      setResumen({
        clasesHoy: datosClases.clases,
        usuariosRegistrados: datosUsuarios?.cantidadUsuarios ?? null,
        productosActivos: datosProductos?.cantidadProductos ?? null,
      });
      setError("");
    };
    cargarResumen();
    return () => {
      vigente = false;
    };
  }, [recarga]);

  if (error) {
    return (
      <MensajeError
        mensaje={error}
        alReintentar={() => {
          setError("");
          setRecarga(recarga + 1);
        }}
      />
    );
  }
  if (!resumen) return <Cargando texto="Cargando el resumen del día..." />;

  const totalInscriptos = resumen.clasesHoy.reduce((total, clase) => total + clase.cantidadInscriptos, 0);
  const proximaClase = resumen.clasesHoy.find((clase) => !claseYaEmpezo(clase.fecha, clase.horario));

  const tarjetas = [
    {
      icono: LuCalendarDays,
      titulo: "Clases hoy",
      valor: resumen.clasesHoy.length,
      detalle: proximaClase ? `Próxima: ${proximaClase.horario} ${proximaClase.servicio.nombre}` : "No quedan clases hoy",
    },
    { icono: LuUsers, titulo: "Inscriptos hoy", valor: totalInscriptos, detalle: `En las ${resumen.clasesHoy.length} clases` },
    { icono: LuUsers, titulo: "Usuarios registrados", valor: resumen.usuariosRegistrados ?? "—", detalle: "Total en el sistema" },
    { icono: LuPackage, titulo: "Productos activos", valor: resumen.productosActivos ?? "—", detalle: "Visibles en la tienda" },
  ];

  // ?nuevo=1 abre directamente el formulario de alta de cada sección
  const accesos = [
    { texto: "Nueva clase", ruta: "/admin/clases?nuevo=1" },
    { texto: "Nuevo servicio", ruta: "/admin/servicios?nuevo=1" },
    { texto: "Nuevo producto", ruta: "/admin/productos?nuevo=1" },
    { texto: "Nuevo usuario", ruta: "/admin/usuarios?nuevo=1" },
  ];

  return (
    <div>
      <h2 className="text-4xl text-white sm:text-5xl">Bienvenido, {usuario?.nombre}</h2>
      <p className="mt-1 text-texto-suave">Esto es lo que pasa hoy en Forja Gym.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tarjetas.map(({ icono: Icono, titulo, valor, detalle }) => (
          <div key={titulo} className="tarjeta p-5">
            <p className="flex items-center gap-2 text-sm text-texto-suave">
              <Icono aria-hidden="true" /> {titulo}
            </p>
            <p className="mt-2 font-titulo text-5xl font-bold text-white">{valor}</p>
            <p className="mt-1 text-xs text-texto-suave">{detalle}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_300px]">
        <section className="tarjeta overflow-hidden" aria-labelledby="titulo-clases-hoy">
          <div className="flex items-center justify-between border-b border-borde px-5 py-4">
            <h2 id="titulo-clases-hoy" className="text-2xl text-white">Clases de hoy</h2>
            <Link to="/admin/clases" className="text-sm font-semibold text-lima hover:underline">
              Ver todas
            </Link>
          </div>
          {resumen.clasesHoy.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-texto-suave">No hay clases programadas para hoy.</p>
          ) : (
            <ul className="divide-y divide-borde">
              {resumen.clasesHoy.map((clase) => (
                <ClaseDeHoy key={clase._id} clase={clase} />
              ))}
            </ul>
          )}
        </section>

        <section className="tarjeta p-5" aria-labelledby="titulo-accesos">
          <h2 id="titulo-accesos" className="text-2xl text-white">Accesos rápidos</h2>
          <div className="mt-4 space-y-2">
            {accesos.map((acceso) => (
              <Link key={acceso.ruta} to={acceso.ruta} className="btn-secundario w-full justify-start">
                <LuPlus aria-hidden="true" /> {acceso.texto}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
