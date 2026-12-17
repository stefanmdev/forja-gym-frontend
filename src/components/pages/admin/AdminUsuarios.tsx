import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { LuPlus } from "react-icons/lu";
import { useAppContext } from "../../../context/AppContext";
import { obtenerMensajeError } from "../../../helpers/api";
import { borrarUsuario, listarUsuarios } from "../../../helpers/queriesUsuarios";
import type { ListadoUsuarios, Plan, Usuario } from "../../../interfaces/usuarios";
import { alertaError, avisoBreve, confirmarAccion } from "../../../utils/alertas";
import { OPCIONES_PLAN } from "../../../utils/planes";
import FilaUsuario from "../../services/FilaUsuario";
import Buscador from "../../shared/Buscador";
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

  const buscar = (nuevoTermino: string) => {
    if (nuevoTermino === termino && pagina === 1) return;
    setCargando(true);
    setTermino(nuevoTermino);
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
          <Buscador
            etiqueta="Buscar por nombre, apellido o email"
            placeholder="Buscar por nombre o email"
            alBuscar={buscar}
            anchoCampo="md:w-72"
          />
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
                  {listado.usuarios.map((usuario) => (
                    <FilaUsuario
                      key={usuario._id}
                      usuario={usuario}
                      esActual={usuario._id === usuarioActual?._id}
                      alEditar={setEdicion}
                      alBorrar={borrar}
                    />
                  ))}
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
