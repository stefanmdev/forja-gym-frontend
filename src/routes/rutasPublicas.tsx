import { Route } from "react-router";
import Carrito from "../components/pages/Carrito";
import Contacto from "../components/pages/Contacto";
import DetallePlan from "../components/pages/DetallePlan";
import Error404 from "../components/pages/Error404";
import Inicio from "../components/pages/Inicio";
import Login from "../components/pages/Login";
import Nosotros from "../components/pages/Nosotros";
import Registro from "../components/pages/Registro";
import Tienda from "../components/pages/Tienda";

// Páginas que se pueden ver sin iniciar sesión.
// Es una constante y no un componente: <Routes> solo acepta <Route> o fragmentos como hijos.
export const rutasPublicas = (
  <>
    <Route index element={<Inicio />} />
    <Route path="tienda" element={<Tienda />} />
    <Route path="carrito" element={<Carrito />} />
    <Route path="planes/:slug" element={<DetallePlan />} />
    <Route path="login" element={<Login />} />
    <Route path="registro" element={<Registro />} />
    <Route path="contacto" element={<Contacto />} />
    <Route path="nosotros" element={<Nosotros />} />

    {/* Página 404 obligatoria (consigna) */}
    <Route path="*" element={<Error404 />} />
  </>
);
