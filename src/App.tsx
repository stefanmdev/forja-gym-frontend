import { BrowserRouter, Route, Routes } from "react-router";
import AppProvider from "./context/AppProvider";
import ProtectorRutas from "./components/routes/ProtectorRutas";
import LayoutAdmin from "./components/shared/LayoutAdmin";
import LayoutPublico from "./components/shared/LayoutPublico";
import ScrollAlInicio from "./components/shared/ScrollAlInicio";
import Carrito from "./components/pages/Carrito";
import Contacto from "./components/pages/Contacto";
import DetallePlan from "./components/pages/DetallePlan";
import Error404 from "./components/pages/Error404";
import Inicio from "./components/pages/Inicio";
import Login from "./components/pages/Login";
import Nosotros from "./components/pages/Nosotros";
import Registro from "./components/pages/Registro";
import Reservas from "./components/pages/Reservas";
import ResultadoPago from "./components/pages/ResultadoPago";
import Tienda from "./components/pages/Tienda";
import AdminClases from "./components/pages/admin/AdminClases";
import AdminProductos from "./components/pages/admin/AdminProductos";
import AdminServicios from "./components/pages/admin/AdminServicios";
import AdminUsuarios from "./components/pages/admin/AdminUsuarios";
import Dashboard from "./components/pages/admin/Dashboard";

// Rutas acordadas por el grupo (ver CLAUDE.md del proyecto: públicas, con sesión y de administración)
function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollAlInicio />
        <Routes>
          {/* Sitio público: Menu + página + Footer */}
          <Route element={<LayoutPublico />}>
            <Route index element={<Inicio />} />
            <Route path="tienda" element={<Tienda />} />
            <Route path="carrito" element={<Carrito />} />
            <Route path="planes/:slug" element={<DetallePlan />} />
            <Route path="login" element={<Login />} />
            <Route path="registro" element={<Registro />} />
            <Route path="contacto" element={<Contacto />} />
            <Route path="nosotros" element={<Nosotros />} />

            {/* Con sesión iniciada */}
            <Route element={<ProtectorRutas />}>
              <Route path="reservas" element={<Reservas />} />
              {/* key distinta: al pasar de un resultado a otro, la página se vuelve a montar */}
              <Route path="pago/aprobado" element={<ResultadoPago key="aprobado" estado="aprobado" />} />
              <Route path="pago/pendiente" element={<ResultadoPago key="pendiente" estado="pendiente" />} />
              <Route path="pago/rechazado" element={<ResultadoPago key="rechazado" estado="rechazado" />} />
            </Route>

            {/* Página 404 obligatoria (consigna) */}
            <Route path="*" element={<Error404 />} />
          </Route>

          {/* Panel de administración: sesión + rol admin */}
          <Route path="admin" element={<ProtectorRutas soloAdmin />}>
            <Route element={<LayoutAdmin />}>
              <Route index element={<Dashboard />} />
              <Route path="usuarios" element={<AdminUsuarios />} />
              <Route path="clases" element={<AdminClases />} />
              <Route path="servicios" element={<AdminServicios />} />
              <Route path="productos" element={<AdminProductos />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
