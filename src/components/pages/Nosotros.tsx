import { Link } from "react-router";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { LuStar } from "react-icons/lu";
import { EQUIPO, OPINIONES_WEB } from "../../utils/datosGimnasio";
import { obtenerIniciales } from "../../utils/formateador";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";

// Cinco estrellas: se pintan de lima las que corresponden a la calificación
const Estrellas = ({ cantidad }: { cantidad: number }) => (
  <span role="img" className="mt-1 flex gap-0.5" aria-label={`${cantidad} de 5 estrellas`}>
    {[1, 2, 3, 4, 5].map((numero) => (
      <LuStar
        key={numero}
        aria-hidden="true"
        className={`size-4 ${numero <= cantidad ? "fill-lima text-lima" : "text-zinc-600"}`}
      />
    ))}
  </span>
);

// Página "Acerca de nosotros": el equipo que desarrolló el sitio (requisito de la consigna)
const Nosotros = () => (
  <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <EncabezadoSeccion nivel="h1" etiqueta="Acerca de nosotros" titulo="Quiénes hicimos Forja" />
    <blockquote className="mt-6 max-w-3xl font-titulo text-3xl leading-tight font-bold text-zinc-100 sm:text-4xl">
      “Cinco personas, un mismo objetivo: que entrenar sea simple desde el primer clic.”
    </blockquote>
    <p className="mt-3 text-sm text-texto-suave">Proyecto Final · RollingCode School · Grupo 1</p>

    <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {EQUIPO.map((integrante) => {
        const [nombre, apellido] = integrante.nombre.split(" ");
        return (
          <li key={integrante.nombre} className="tarjeta flex flex-col items-center p-5 text-center">
            {integrante.foto ? (
              <img
                src={integrante.foto}
                alt={`Foto de ${integrante.nombre}`}
                className="size-24 rounded-full border border-borde object-cover"
                loading="lazy"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-full border border-borde bg-superficie-2  font-titulo text-3xl font-bold text-zinc-200">
                {obtenerIniciales(nombre, apellido)}
              </div>
            )}

            <h2 className="mt-4 font-sans text-base font-semibold tracking-normal text-white normal-case">{integrante.nombre}</h2>
            <p className="text-xs text-texto-suave">{integrante.rol}</p>
            <div className="mt-4 flex gap-2">
              <Link to="/github" className="btn-icono" aria-label={`GitHub de ${integrante.nombre}`}>
                <FaGithub aria-hidden="true" />
              </Link>
              <Link to="/linkedin" className="btn-icono" aria-label={`LinkedIn de ${integrante.nombre}`}>
                <FaLinkedinIn aria-hidden="true" />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>

    {/* Opiniones sobre la experiencia de uso de la web (ilustrativas, ver OPINIONES_WEB) */}
    <h2 className="mt-16 text-4xl text-white">Opiniones de usuarios</h2>
    <p className="mt-2 text-sm text-texto-suave">Opiniones ilustrativas sobre la experiencia de uso del sitio.</p>
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {OPINIONES_WEB.map((opinion) => {
        const [nombre, apellido] = opinion.nombre.split(" ");
        return (
          <figure key={opinion.nombre} className="tarjeta flex flex-col p-6">
            <figcaption className="flex items-center gap-3">
              {opinion.foto ? (
                <img src={opinion.foto} alt={`Foto de ${opinion.nombre}`} className="size-14 rounded-full border border-borde object-cover" loading="lazy" />
              ) : (
                <span
                  className="flex size-14 shrink-0 items-center justify-center rounded-full border border-lima/40 bg-lima/10 font-titulo text-xl font-bold text-lima"
                  aria-hidden="true"
                >
                  {obtenerIniciales(nombre, apellido)}
                </span>
              )}
              <span>
                <span className="block font-semibold text-white">{opinion.nombre}</span>
                <Estrellas cantidad={opinion.estrellas} />
              </span>
            </figcaption>
            <blockquote className="mt-4 text-sm text-zinc-300">“{opinion.texto}”</blockquote>
          </figure>
        );
      })}
    </div>
  </section>
);

export default Nosotros;
