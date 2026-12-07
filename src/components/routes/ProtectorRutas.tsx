import { Navigate, Outlet, useLocation } from "react-router";
import { useAppContext } from "../../context/AppContext";
import { Cargando } from "../shared/Estados";

interface ProtectorRutasProps {
  // true: además de la sesión, exige el rol admin
  soloAdmin?: boolean;
}

// Protege las rutas que necesitan sesión (/reservas, /pago/*) y las de administración.
// Es solo una ayuda visual: la seguridad real la ponen autenticador y esAdmin en el backend.
const ProtectorRutas = ({ soloAdmin = false }: ProtectorRutasProps) => {
  const { usuario, verificandoSesion } = useAppContext();
  const ubicacion = useLocation();

  // Mientras se consulta el perfil no se decide nada: si se redirigiera ahora,
  // un F5 en una ruta privada mandaría al login aunque la sesión siga vigente.
  if (verificandoSesion) {
    return <Cargando texto="Verificando la sesión..." />;
  }

  if (!usuario) {
    // Se guarda la ruta para volver a ella después del login
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />;
  }

  if (soloAdmin && usuario.rol !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectorRutas;
