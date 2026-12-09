import { Link } from "react-router";
import isotipo from "../../assets/logo-forja.svg";

interface LogoProps {
  // Muestra solo el texto (como en el footer de los mockups) o el isotipo + texto
  soloTexto?: boolean;
  className?: string;
}

const Logo = ({ soloTexto = false, className = "" }: LogoProps) => {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="FORJA GYM, ir al inicio">
      {!soloTexto && <img src={isotipo} alt="" className="size-9" width={36} height={36} />}
      <span className="font-titulo text-2xl leading-none font-bold tracking-wide text-white uppercase [font-stretch:condensed]">
        Forja <span className="text-lima">Gym</span>
      </span>
    </Link>
  );
};

export default Logo;
