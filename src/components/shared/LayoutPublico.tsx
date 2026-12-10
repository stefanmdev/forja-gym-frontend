import { Outlet } from "react-router";
import Footer from "./Footer";
import Menu from "./Menu";

// Estructura de las páginas del sitio: Navbar, contenido de la ruta y Footer
const LayoutPublico = () => (
  <div className="flex min-h-screen flex-col">
    <Menu />
    <main className="grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default LayoutPublico;
