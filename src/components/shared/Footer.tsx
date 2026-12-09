import { Link } from "react-router";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { DATOS_CONTACTO } from "../../utils/datosGimnasio";
import Logo from "./Logo";

export const RedesSociales = () => (
  <div className="flex gap-2">
    <Link to={DATOS_CONTACTO.redes.instagram} className="btn-icono size-10" aria-label="Instagram de FORJA GYM">
      <FaInstagram aria-hidden="true" />
    </Link>
    <Link to={DATOS_CONTACTO.redes.facebook} className="btn-icono size-10" aria-label="Facebook de FORJA GYM">
      <FaFacebookF aria-hidden="true" />
    </Link>
    <Link to={DATOS_CONTACTO.redes.whatsapp} className="btn-icono size-10" aria-label="WhatsApp de FORJA GYM">
      <FaWhatsapp aria-hidden="true" />
    </Link>
  </div>
);

const Footer = () => {
  const claseTitulo = "mb-4 text-xs font-bold tracking-[0.2em] text-texto-suave uppercase";
  const claseEnlace = "text-sm text-zinc-200 hover:text-lima";

  return (
    <footer className="border-t border-borde bg-fondo">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 mb-5 max-w-xs text-sm text-texto-suave">Musculación, clases grupales, reserva online y tienda.</p>
          <RedesSociales />
        </div>

        <div>
          <h2 className={claseTitulo}>Navegación</h2>
          <ul className="space-y-2.5">
            <li><Link to="/" className={claseEnlace}>Inicio</Link></li>
            <li><Link to="/#planes" className={claseEnlace}>Planes</Link></li>
            <li><Link to="/#servicios" className={claseEnlace}>Servicios</Link></li>
            <li><Link to="/tienda" className={claseEnlace}>Tienda</Link></li>
            <li><Link to="/nosotros" className={claseEnlace}>Nosotros</Link></li>
            <li><Link to="/contacto" className={claseEnlace}>Contacto</Link></li>
          </ul>
        </div>

        <div>
          <h2 className={claseTitulo}>Contacto</h2>
          {/* Teléfono y email como enlaces: en el celular abren la llamada o el correo */}
          <address className="space-y-2.5 text-sm text-zinc-200 not-italic">
            <p className="flex items-center gap-2">
              <LuMapPin className="shrink-0 text-lima" aria-hidden="true" /> {DATOS_CONTACTO.direccion}
            </p>
            <a href={`tel:${DATOS_CONTACTO.telefono.replace(/[^\d+]/g, "")}`} className={`flex items-center gap-2 ${claseEnlace}`}>
              <LuPhone className="shrink-0 text-lima" aria-hidden="true" /> {DATOS_CONTACTO.telefono}
            </a>
            <a href={`mailto:${DATOS_CONTACTO.email}`} className={`flex items-center gap-2 break-all ${claseEnlace}`}>
              <LuMail className="shrink-0 text-lima" aria-hidden="true" /> {DATOS_CONTACTO.email}
            </a>
          </address>
        </div>

        <div>
          <h2 className={claseTitulo}>Horarios</h2>
          <ul className="space-y-2.5 text-sm text-zinc-200">
            {DATOS_CONTACTO.horarios.map((item) => (
              <li key={item.dias}>{item.dias}: {item.horario}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-borde px-4 py-6 text-xs text-texto-suave sm:flex-row sm:justify-between sm:px-6">
        <p>© {new Date().getFullYear()} Forja Gym</p>
        <p>Proyecto Final RollingCode School · Grupo 1</p>
      </div>
    </footer>
  );
};

export default Footer;
