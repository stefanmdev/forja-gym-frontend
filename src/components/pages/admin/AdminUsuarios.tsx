import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { LuPencil, LuPlus, LuSearch, LuTrash2 } from "react-icons/lu";
import { useAppContext } from "../../../context/AppContext";
import { obtenerMensajeError } from "../../../helpers/api";
import { borrarUsuario, listarUsuarios } from "../../../helpers/queriesUsuarios";
import type { ListadoUsuarios, Plan, Usuario } from "../../../interfaces/usuarios";
import { alertaError, avisoBreve, confirmarAccion } from "../../../utils/alertas";
import { formatearFechaArgentina, obtenerIniciales } from "../../../utils/formateador";
import { NOMBRES_PLAN, OPCIONES_PLAN, planActivo } from "../../../utils/planes";
import { Cargando, MensajeError, SinResultados } from "../../shared/Estados";
import Modal from "../../shared/Modal";
import Paginacion from "../../shared/Paginacion";
import FormularioUsuario from "./FormularioUsuario";

// 15 usuarios por página, como sugiere la consigna (el backend usa el mismo valor por defecto)
const USUARIOS_POR_PAGINA = 15;

// CRUD de usuarios (mockup 12). La búsqueda, el filtro por plan y la paginación los hace el backend.
const AdminUsuarios = () => {
  const { usuario: usuarioActual, setUsuario } = useAppContext();
  const [parametros, setParametros] = useSearchParams();
  const [listado, setListado] = useState<ListadoUsuarios | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [textoBuscador, setTextoBuscador] = useState("");
  const [termino, setTermino] = useState("");
  const [plan, setPlan] = useState<Plan | "">("");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);
  // null: modal cerrado; "nuevo": crear; un usuario: editarlo. ?nuevo=1 lo abre desde accesos rápidos
  const [edicion, setEdicion] = useState<Usuario | "nuevo" | null>(parametros.get("nuevo") === "1" ? "nuevo" : null);

  // Cierra el modal y quita ?nuevo=1 de la URL: si no, al recargar la página se vuelve a abrir
  const cerrarModal = () => {
    setEdicion(null);
    if (parametros.has("nuevo")) setParametros({}, { replace: true });
  };

  useEffect(() => {
    let vigente = true;
    const cargarUsuarios = async () => {
      const respuesta = await listarUsuarios({ termino, plan, pagina, limite: USUARIOS_POR_PAGINA });
      if (!vigente) return;
      if (respuesta?.ok) {
        setListado(await respuesta.json());
        setError("");
      } else {
        setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los usuarios"));
      }
      setCargando(false);
    };
    cargarUsuarios();
    return () => {
      vigente = false;
    };
  }, [termino, plan, pagina, recarga]);

  const recargar = () => {
    setCargando(true);
    setRecarga(recarga + 1);
  };

  const buscar = (evento: FormEvent) => {
    evento.preventDefault();
    const limpio = textoBuscador.trim();
    if (limpio === termino && pagina === 1) return;
    setCargando(true);
    setTermino(limpio);
    setPagina(1);
  };

  const cambiarPlan = (valor: string) => {
    setCargando(true);
    setPlan(OPCIONES_PLAN.find(([opcion]) => opcion === valor)?.[0] ?? "");
    setPagina(1);
  };

  const cambiarPagina = (nueva: number) => {
    setCargando(true);
    setPagina(nueva);
  };

  const borrar = async (usuario: Usuario) => {
    const confirmado = await confirmarAccion(
      "¿Eliminar el usuario?",
      `Se va a eliminar la cuenta de ${usuario.nombre} ${usuario.apellido}, sus reservas y su carrito. No se puede deshacer.`,
      "Sí, eliminar",
    );
    if (!confirmado) return;
    const respuesta = await borrarUsuario(usuario._id);
    if (respuesta?.ok) {
      avisoBreve("Usuario eliminado");
      // Si era el último de la página, se vuelve a la anterior
      if (listado?.usuarios.length === 1 && pagina > 1) {
        cambiarPagina(pagina - 1);
      } else {
        recargar();
      }
      return;
    }
    // 409: tiene pedidos registrados. 403: es la propia cuenta.
    alertaError("No se pudo eliminar", await obtenerMensajeError(respuesta, "Probá de nuevo"));
  };

  return (
    <div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 md:flex-row">
          <form onSubmit={buscar} role="search" className="flex gap-2">
            <div className="relative grow">
              <LuSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar por nombre, apellido o email"
                value={textoBuscador}
                onChange={(evento) => setTextoBuscador(evento.target.value)}
                placeholder="Buscar por nombre o email"
                className="campo pl-9 md:w-72"
              />
            </div>
            <button type="submit" className="btn-secundario">
              Buscar
            </button>
          </form>
          <select aria-label="Filtrar por plan" className="campo md:w-48" value={plan} onChange={(evento) => cambiarPlan(evento.target.value)}>
            <option value="">Todos los planes</option>
            {OPCIONES_PLAN.map(([valor, nombre]) => (
              <option key={valor} value={valor}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={() => setEdicion("nuevo")} className="btn-primario self-start xl:self-auto">
          <LuPlus aria-hidden="true" /> Nuevo usuario
        </button>
      </div>

      <div className="mt-6">
        {cargando ? (
          <Cargando texto="Cargando usuarios..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={recargar} />
        ) : !listado || listado.usuarios.length === 0 ? (
          <SinResultados titulo="No hay usuarios con esos filtros" />
        ) : (
          <div className="tarjeta overflow-hidden">
            {/* En pantallas chicas la tabla se desplaza hacia el costado */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm whitespace-nowrap">
                <caption className="sr-only">Usuarios registrados</caption>
                <thead className="border-b border-borde text-xs tracking-wider text-texto-suave uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Usuario</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Teléfono</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Rol</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {listado.usuarios.map((usuario) => {
                    const esActual = usuario._id === usuarioActual?._id;
                    const pagado = planActivo(usuario.planVigenteHasta);
                    const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`;
                    return (
                      <tr key={usuario._id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-superficie-2 text-xs font-bold text-lima" aria-hidden="true">
                              {obtenerIniciales(usuario.nombre, usuario.apellido)}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-white">
                                {nombreCompleto} {esActual && <span className="text-xs font-normal text-texto-suave">(vos)</span>}
                              </p>
                              <p className="truncate text-xs text-texto-suave">{usuario.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-zinc-300">{usuario.telefono}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`insignia ${usuario.plan === "sin-plan" ? "border-borde text-zinc-300" : "border-lima/40 bg-lima/10 text-lima"}`}
                          >
                            {NOMBRES_PLAN[usuario.plan]}
                          </span>
                          {usuario.plan !== "sin-plan" && (
                            <p className={`mt-1 text-xs ${pagado ? "text-texto-suave" : "text-amber-400"}`}>
                              {pagado && usuario.planVigenteHasta
                                ? `Pagado hasta ${formatearFechaArgentina(usuario.planVigenteHasta)}`
                                : "Pago pendiente"}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {usuario.rol === "admin" ? (
                            <span className="insignia border-amber-400/40 bg-amber-400/10 text-amber-300">Admin</span>
                          ) : (
                            <span className="insignia border-borde text-zinc-300">Usuario</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" className="btn-icono" onClick={() => setEdicion(usuario)} aria-label={`Editar a ${nombreCompleto}`}>
                              <LuPencil aria-hidden="true" />
                            </button>
                            {/* El backend no deja que un admin elimine su propia cuenta (403) */}
                            <button
                              type="button"
                              className="btn-icono border-red-500/40 text-red-400 hover:border-red-500 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                              onClick={() => borrar(usuario)}
                              disabled={esActual}
                              aria-label={`Eliminar a ${nombreCompleto}`}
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
              <p className="text-sm text-texto-suave">
                Página {listado.paginaActual} de {Math.max(listado.totalPaginas, 1)} · {listado.cantidadUsuarios}{" "}
                {listado.cantidadUsuarios === 1 ? "usuario" : "usuarios"}
              </p>
              <Paginacion paginaActual={listado.paginaActual} totalPaginas={listado.totalPaginas} alCambiarPagina={cambiarPagina} />
            </div>
          </div>
        )}
      </div>

      {edicion && (
        <Modal titulo={edicion === "nuevo" ? "Nuevo usuario" : "Editar usuario"} alCerrar={cerrarModal}>
          <FormularioUsuario
            usuario={edicion === "nuevo" ? undefined : edicion}
            esUsuarioActual={edicion !== "nuevo" && edicion._id === usuarioActual?._id}
            alGuardar={(usuarioGuardado) => {
              // Si el admin editó sus propios datos, se actualiza también la sesión (nombre del encabezado)
              if (usuarioGuardado._id === usuarioActual?._id) setUsuario(usuarioGuardado);
              cerrarModal();
              recargar();
            }}
            alCancelar={cerrarModal}
          />
        </Modal>
      )}
    </div>
  );
};

export default AdminUsuarios;
