import { BrowserRouter, Route, Routes } from "react-router";
import AppProvider from "./context/AppProvider";
import LayoutPublico from "./components/shared/LayoutPublico";
import ScrollAlInicio from "./components/shared/ScrollAlInicio";
import { rutasAdmin } from "./routes/rutasAdmin";
import { rutasProtegidas } from "./routes/rutasProtegidas";
import { rutasPublicas } from "./routes/rutasPublicas";

// Estructura general de la aplicación. Las rutas acordadas por el grupo están en src/routes/,
// separadas en públicas, con sesión y de administración.
function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollAlInicio />
        <Routes>
          {/* Sitio público: Menu + página + Footer */}
          <Route element={<LayoutPublico />}>
            {rutasPublicas}
            {rutasProtegidas}
          </Route>

          {/* Panel de administración, con su propio layout */}
          {rutasAdmin}
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
