import { Link } from "react-router";

// Página 404 inicial (obligatoria): se muestra en cualquier ruta inexistente.
// Se reemplaza por el diseño aprobado en la rama de su funcionalidad.
const Error404 = () => (
  <section className="mx-auto max-w-2xl px-4 py-20 text-center">
    <p className="etiqueta-seccion">Error 404</p>
    <h1 className="mt-2 text-4xl text-white">Página no encontrada</h1>
    <Link to="/" className="btn-primario mt-8">
      Volver al inicio
    </Link>
  </section>
);

export default Error404;
