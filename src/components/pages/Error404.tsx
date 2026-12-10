import { Link } from "react-router";
import { LuHouse } from "react-icons/lu";

// Página 404 (obligatoria): se muestra en cualquier ruta inexistente
// y en los enlaces que todavía no tienen funcionalidad (por ejemplo, las redes sociales).
const Error404 = () => (
  <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
    <p
      aria-hidden="true"
      className="font-titulo text-[9rem] leading-none font-bold text-transparent sm:text-[12rem]"
      style={{ WebkitTextStroke: "3px var(--color-lima)", filter: "drop-shadow(0 0 24px rgb(200 241 53 / 0.45))" }}
    >
      404
    </p>
    <p className="etiqueta-seccion mt-4">Error 404</p>
    <h1 className="mt-2 text-4xl text-white sm:text-5xl">Página no encontrada</h1>
    <p className="mt-4 text-texto-suave">
      La página que buscás no existe o todavía no está disponible. Volvé al inicio y seguí entrenando con nosotros.
    </p>
    <Link to="/" className="btn-primario mt-8 px-6 py-3">
      <LuHouse aria-hidden="true" /> Volver al inicio
    </Link>
  </section>
);

export default Error404;
