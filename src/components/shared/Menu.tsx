import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { LuMenu, LuShoppingCart, LuX } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { cerrarSesion } from "../../helpers/queriesAuth";
import { avisoBreve } from "../../utils/alertas";
import { claseEnlaceMenu } from "../../utils/estilos";
import Logo from "./Logo";
import MenuCuenta from "./MenuCuenta.tsx";

const Menu = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { usuario, setUsuario, itemsCarrito } = useAppContext();
  // Unidades en el carrito (la suma de las cantidades), para el número del ícono
  const cantidadCarrito = itemsCarrito.reduce((total, item) => total + item.cantidad, 0);
  const navegacion = useNavigate();

  const logout = async () => {
    // El backend borra la cookie; acá se limpia el usuario guardado en el contexto
    await cerrarSesion();
    setUsuario(null);
    setMenuAbierto(false);
    avisoBreve("Cerraste sesión");
    navegacion("/");
  };

  const cerrarMenu = () => setMenuAbierto(false);

  // Enlaces principales: "Reservas" solo con sesión y "Admin" solo para administradores
  const enlaces = (
    <>
      <NavLink to="/" end className={claseEnlaceMenu} onClick={cerrarMenu}>
        Inicio
      </NavLink>
      <Link to="/#planes" className={claseEnlaceMenu({ isActive: false })} onClick={cerrarMenu}>
        Planes
      </Link>
      <NavLink to="/tienda" className={claseEnlaceMenu} onClick={cerrarMenu}>
        Tienda
      </NavLink>
      {usuario && (
        <NavLink to="/reservas" className={claseEnlaceMenu} onClick={cerrarMenu}>
          Reservas
        </NavLink>
      )}
      <NavLink to="/contacto" className={claseEnlaceMenu} onClick={cerrarMenu}>
        Contacto
      </NavLink>
      <NavLink to="/nosotros" className={claseEnlaceMenu} onClick={cerrarMenu}>
        Nosotros
      </NavLink>
      {usuario?.rol === "admin" && (
        <NavLink to="/admin" className={claseEnlaceMenu} onClick={cerrarMenu}>
          <span className="text-lima">Admin</span>
        </NavLink>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-borde bg-fondo/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <div className="hidden items-center gap-6 lg:flex">{enlaces}</div>

        <div className="flex items-center gap-2">
          <Link
            to="/carrito"
            className="btn-icono relative size-10"
            aria-label={cantidadCarrito > 0 ? `Carrito, ${cantidadCarrito} ${cantidadCarrito === 1 ? "producto" : "productos"}` : "Carrito"}
          >
            <LuShoppingCart className="size-5" aria-hidden="true" />
            {cantidadCarrito > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-lima px-1 text-[11px] font-bold text-fondo" aria-hidden="true">
                {cantidadCarrito > 99 ? "99+" : cantidadCarrito}
              </span>
            )}
          </Link>

          {usuario ? (
            <MenuCuenta usuario={usuario} alCerrarSesion={logout} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/registro" className="btn-secundario px-4 py-2">
                Registrarse
              </Link>
              <Link to="/login" className="btn-primario px-4 py-2">
                Iniciar sesión
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="btn-icono size-10 lg:hidden"
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          >
            {menuAbierto ? <LuX className="size-5" /> : <LuMenu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Menú desplegable para celulares y tablets */}
      {menuAbierto && (
        <div id="menu-movil" className="border-t border-borde bg-fondo px-4 pt-2 pb-6 lg:hidden">
          <div className="flex flex-col gap-1 [&>a]:rounded-lg [&>a]:px-3 [&>a]:py-2.5 [&>a]:text-base">{enlaces}</div>
          {!usuario && (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
              <Link to="/registro" className="btn-secundario" onClick={cerrarMenu}>
                Registrarse
              </Link>
              <Link to="/login" className="btn-primario" onClick={cerrarMenu}>
                Iniciar sesión
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};


export default Menu;
