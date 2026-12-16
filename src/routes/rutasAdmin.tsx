import { Route } from "react-router";
import AdminClases from "../components/pages/admin/AdminClases";
import AdminProductos from "../components/pages/admin/AdminProductos";
import AdminServicios from "../components/pages/admin/AdminServicios";
import AdminUsuarios from "../components/pages/admin/AdminUsuarios";
import Dashboard from "../components/pages/admin/Dashboard";
import ProtectorRutas from "../components/routes/ProtectorRutas";
import LayoutAdmin from "../components/shared/LayoutAdmin";

// Panel de administración: sesión + rol admin
export const rutasAdmin = (
  <Route path="admin" element={<ProtectorRutas soloAdmin />}>
    <Route element={<LayoutAdmin />}>
      <Route index element={<Dashboard />} />
      <Route path="usuarios" element={<AdminUsuarios />} />
      <Route path="clases" element={<AdminClases />} />
      <Route path="servicios" element={<AdminServicios />} />
      <Route path="productos" element={<AdminProductos />} />
    </Route>
  </Route>
);
