import { Link } from "react-router";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { LuBox, LuGitBranch, LuLayoutGrid } from "react-icons/lu";
import { EQUIPO } from "../../utils/datosGimnasio";
import { obtenerIniciales } from "../../utils/formateador";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";

const FORMA_DE_TRABAJO = [
  { icono: LuLayoutGrid, titulo: "Kanban en Trello", texto: "Cada tarea con responsable, prioridad y criterios de aceptación." },
  { icono: LuGitBranch, titulo: "Git con ramas por funcionalidad", texto: "Pull requests revisados por otro integrante antes de integrar." },
  { icono: LuBox, titulo: "Backend primero", texto: "Definimos modelos y API, y después construimos las pantallas." },
];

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

    <h2 className="mt-16 text-4xl text-white">Cómo trabajamos</h2>
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {FORMA_DE_TRABAJO.map(({ icono: Icono, titulo, texto }) => (
        <div key={titulo} className="tarjeta p-6">
          <div className="flex size-10 items-center justify-center rounded-lg bg-lima/10">
            <Icono className="size-5 text-lima" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-sans text-base font-semibold tracking-normal text-white normal-case">{titulo}</h3>
          <p className="mt-1 text-sm text-texto-suave">{texto}</p>
        </div>
      ))}
    </div>
  </section>
);

export default Nosotros;
