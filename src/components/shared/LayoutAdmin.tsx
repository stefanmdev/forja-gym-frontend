import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  LuCalendarDays,
  LuExternalLink,
  LuHouse,
  LuLayers,
  LuLogOut,
  LuMenu,
  LuPackage,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { cerrarSesion } from "../../helpers/queriesAuth";
import { VERSION_SISTEMA } from "../../utils/datosGimnasio";
import { formatearFechaLarga, obtenerIniciales } from "../../utils/formateador";
import Logo from "./Logo";

const SECCIONES = [
  { ruta: "/admin", titulo: "Dashboard", icono: LuHouse },
  { ruta: "/admin/usuarios", titulo: "Usuarios", icono: LuUsers },
  { ruta: "/admin/clases", titulo: "Clases", icono: LuCalendarDays },
  { ruta: "/admin/servicios", titulo: "Servicios", icono: LuLayers },
  { ruta: "/admin/productos", titulo: "Productos", icono: LuPackage },
];

// Estructura del panel de administración: menú lateral + encabezado + contenido
const LayoutAdmin = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { usuario, setUsuario } = useAppContext();
  const { pathname } = useLocation();

  const seccionActual = SECCIONES.find((seccion) => seccion.ruta === pathname)?.titulo ?? "Administración";

  // El backend borra la cookie y acá se limpia el usuario del contexto.
  // Al quedar sin usuario, ProtectorRutas redirige al login.
  const logout = async () => {
    await cerrarSesion();
    setUsuario(null);
  };

  const claseEnlace = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
      isActive ? "bg-lima/10 font-semibold text-lima" : "text-zinc-300 hover:bg-superficie-2 hover:text-white"
    }`;

  return (
    <div className="min-h-screen lg:flex">
      {/* Menú lateral: fijo en escritorio, desplegable en celulares */}
      <aside
        className={`${menuAbierto ? "flex" : "hidden"} fixed inset-0 z-40 w-full flex-col border-r border-borde bg-fondo p-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}
      >
        <div className="flex items-center justify-between">
          <div>
            <Logo />
            <span className="insignia mt-2 border-lima/40 bg-lima/10 text-lima">Panel de administración</span>
          </div>
          <button type="button" className="btn-icono lg:hidden" onClick={() => setMenuAbierto(false)} aria-label="Cerrar menú">
            <LuX aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-8 flex grow flex-col gap-1" aria-label="Administración">
          <p className="mb-2 px-3 text-xs font-bold tracking-[0.2em] text-texto-suave uppercase">Gestión</p>
          {SECCIONES.map(({ ruta, titulo, icono: Icono }) => (
            <NavLink key={ruta} to={ruta} end className={claseEnlace} onClick={() => setMenuAbierto(false)}>
              <Icono aria-hidden="true" className="size-5" /> {titulo}
            </NavLink>
          ))}

          <p className="mt-6 mb-2 px-3 text-xs font-bold tracking-[0.2em] text-texto-suave uppercase">Sitio</p>
          <Link to="/" className={claseEnlace({ isActive: false })}>
            <LuExternalLink aria-hidden="true" className="size-5" /> Ver sitio
          </Link>
          <button type="button" onClick={logout} className={`${claseEnlace({ isActive: false })} w-full`}>
            <LuLogOut aria-hidden="true" className="size-5" /> Cerrar sesión
          </button>
        </nav>

        <p className="px-3 text-xs text-texto-suave">Versión {VERSION_SISTEMA}</p>
      </aside>

      <div className="min-w-0 grow">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-borde bg-fondo/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button type="button" className="btn-icono lg:hidden" onClick={() => setMenuAbierto(true)} aria-label="Abrir menú">
              <LuMenu aria-hidden="true" />
            </button>
            <h1 className="text-2xl text-white sm:text-3xl">{seccionActual}</h1>
          </div>
          <div className="flex items-center gap-4">
            <p className="hidden text-sm text-texto-suave md:block">{formatearFechaLarga(new Date())}</p>
            {usuario && (
              <span className="flex items-center gap-2 rounded-full border border-borde py-1 pr-3 pl-1 text-sm font-semibold">
                <span className="flex size-8 items-center justify-center rounded-full bg-superficie-2 text-xs">
                  {obtenerIniciales(usuario.nombre, usuario.apellido)}
                </span>
                {usuario.nombre}
              </span>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default LayoutAdmin;
