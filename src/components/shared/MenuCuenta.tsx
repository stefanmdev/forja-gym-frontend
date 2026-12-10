import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { LuCalendarDays, LuChevronDown, LuLayoutDashboard, LuLogOut, LuUsers } from "react-icons/lu";
import type { Usuario } from "../../interfaces/usuarios";
import { obtenerIniciales } from "../../utils/formateador";
import { NOMBRES_PLAN, planActivo } from "../../utils/planes";

interface MenuCuentaProps {
  usuario: Usuario;
  alCerrarSesion: () => void;
}

// "Mi cuenta" es un menú desplegable, sin ruta propia (decisión del grupo)
const MenuCuenta = ({ usuario, alCerrarSesion }: MenuCuentaProps) => {
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);

  // Cierra el menú al hacer clic afuera o al presionar Escape
  useEffect(() => {
    if (!abierto) return;
    const cerrarAfuera = (evento: MouseEvent) => {
      if (!contenedor.current?.contains(evento.target as Node)) setAbierto(false);
    };
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    document.addEventListener("mousedown", cerrarAfuera);
    document.addEventListener("keydown", cerrarConEscape);
    return () => {
      document.removeEventListener("mousedown", cerrarAfuera);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, [abierto]);

  const claseOpcion = "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-superficie-2 hover:text-white";
  const cerrar = () => setAbierto(false);

  return (
    <div className="relative" ref={contenedor}>
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        aria-haspopup="menu"
        // En el celular solo se ven las iniciales: el nombre accesible incluye el nombre completo
        aria-label={`Mi cuenta: ${usuario.nombre} ${usuario.apellido}`}
        className="flex items-center gap-2 rounded-full border border-borde py-1 pr-3 pl-1 text-sm font-semibold text-white hover:border-zinc-500"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-superficie-2 text-xs">
          {obtenerIniciales(usuario.nombre, usuario.apellido)}
        </span>
        <span className="hidden sm:inline">{usuario.nombre}</span>
        <LuChevronDown aria-hidden="true" className={`transition-transform ${abierto ? "rotate-180" : ""}`} />
      </button>

      {abierto && (
        <div role="menu" className="tarjeta absolute right-0 z-50 mt-2 w-64 p-2 shadow-2xl">
          <div className="border-b border-borde px-3 pt-2 pb-3">
            <p className="font-semibold text-white">
              {usuario.nombre} {usuario.apellido}
            </p>
            <p className="truncate text-xs text-texto-suave">{usuario.email}</p>
            {usuario.rol === "admin" ? (
              <span className="insignia mt-2 border-amber-500/40 text-amber-300">Administrador</span>
            ) : (
              <span className="insignia mt-2 border-lima/40 text-lima">
                {NOMBRES_PLAN[usuario.plan]} · {planActivo(usuario.planVigenteHasta) ? "activo" : "sin pagar"}
              </span>
            )}
          </div>
          <div className="pt-2">
            <Link to="/reservas" className={claseOpcion} onClick={cerrar} role="menuitem">
              <LuCalendarDays aria-hidden="true" /> Mis reservas
            </Link>
            {usuario.rol === "admin" && (
              <>
                <Link to="/admin" className={claseOpcion} onClick={cerrar} role="menuitem">
                  <LuLayoutDashboard aria-hidden="true" /> Panel de administración
                </Link>
                <Link to="/admin/usuarios" className={claseOpcion} onClick={cerrar} role="menuitem">
                  <LuUsers aria-hidden="true" /> Administrar usuarios
                </Link>
                <Link to="/admin/clases" className={claseOpcion} onClick={cerrar} role="menuitem">
                  <LuCalendarDays aria-hidden="true" /> Administrar clases
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                cerrar();
                alCerrarSesion();
              }}
              className={`${claseOpcion} w-full text-red-400 hover:text-red-300`}
              role="menuitem"
            >
              <LuLogOut aria-hidden="true" /> Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuCuenta;
