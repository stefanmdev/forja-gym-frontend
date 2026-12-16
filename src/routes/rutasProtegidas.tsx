import { Route } from "react-router";
import Reservas from "../components/pages/Reservas";
import ResultadoPago from "../components/pages/ResultadoPago";
import ProtectorRutas from "../components/routes/ProtectorRutas";

// Páginas que necesitan una sesión iniciada
export const rutasProtegidas = (
  <Route element={<ProtectorRutas />}>
    <Route path="reservas" element={<Reservas />} />
    {/* key distinta: al pasar de un resultado a otro, la página se vuelve a montar */}
    <Route path="pago/aprobado" element={<ResultadoPago key="aprobado" estado="aprobado" />} />
    <Route path="pago/pendiente" element={<ResultadoPago key="pendiente" estado="pendiente" />} />
    <Route path="pago/rechazado" element={<ResultadoPago key="rechazado" estado="rechazado" />} />
  </Route>
);
