import { Link } from "react-router";
import { LuArrowRight, LuCalendarDays, LuDumbbell, LuQuote, LuUsers } from "react-icons/lu";
import { PROFESORES, TESTIMONIOS } from "../../utils/datosGimnasio";
import { obtenerIniciales } from "../../utils/formateador";
import { PLANES_INFO } from "../../utils/planes";
import CardPlan from "../services/CardPlan";
import PublicidadMarcas from "../services/PublicidadMarcas";
import SeccionProductosDestacados from "../services/SeccionProductosDestacados";
import SeccionServicios from "../services/SeccionServicios";
import Clima from "../shared/Clima";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
// Foto ilustrativa de Unsplash (Licencia Unsplash), guardada en el proyecto
import fotoPortada from "../../assets/inicio/portada-entrenamiento-barra.webp";

const BENEFICIOS = [
  { icono: LuCalendarDays, titulo: "Reservá online", texto: "Elegí día y horario de tu clase sin pasar por recepción." },
  { icono: LuDumbbell, titulo: "Tres planes a tu medida", texto: "Solo musculación, solo clases o el plan Full con todo incluido." },
  { icono: LuUsers, titulo: "Profes que te acompañan", texto: "Un equipo que arma tu rutina y te sigue en cada clase." },
];

// Página principal (mockup 01). El <main> lo pone LayoutPublico: acá solo van las secciones.
// Servicios y productos salen del backend; el resto son datos fijos de utils/.
const Inicio = () => (
  <>
    {/* Portada con el clima actual (requisito de la consigna) */}
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
      <div>
        <span className="insignia border-lima/40 bg-lima/10 px-3 py-1 tracking-wider text-lima uppercase">
          Musculación · Clases · Reserva online
        </span>
        <h1 className="mt-6 text-6xl leading-[0.9] text-white sm:text-7xl lg:text-8xl">
          Entrená <br /> con <br /> <span className="text-lima">propósito</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-texto-suave">
          Musculación, clases grupales y profes que te acompañan en cada rutina. Elegí tu plan y reservá tus clases online en segundos.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/#planes" className="btn-primario px-6 py-3">
            Ver planes <LuArrowRight aria-hidden="true" />
          </Link>
          <Link to="/reservas" className="btn-secundario px-6 py-3">
            Reservar una clase
          </Link>
        </div>
      </div>
      <div className="relative">
        {/* Sin loading="lazy": es la primera imagen que se ve al entrar */}
        <img
          src={fotoPortada}
          alt="Mujer haciendo una sentadilla con barra, acompañada por su entrenador"
          width={1200}
          height={900}
          className="aspect-4/3 w-full rounded-3xl border border-borde object-cover"
        />
        <div className="relative -mt-12 px-4 sm:absolute sm:bottom-8 sm:-left-6 sm:mt-0 sm:px-0">
          <Clima />
        </div>
      </div>
    </section>

    <section aria-label="Beneficios" className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 sm:px-6 md:grid-cols-3">
      {BENEFICIOS.map(({ icono: Icono, titulo, texto }) => (
        <div key={titulo} className="tarjeta flex gap-4 p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-lima/10">
            <Icono className="size-5 text-lima" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-sans text-base font-semibold tracking-normal text-white normal-case">{titulo}</h2>
            <p className="mt-1 text-sm text-texto-suave">{texto}</p>
          </div>
        </div>
      ))}
    </section>

    {/* Planes: cada tarjeta lleva a /planes/:slug, con el formulario de consulta */}
    <section id="planes" className="scroll-mt-16 border-y border-borde bg-fondo-alt py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EncabezadoSeccion
          centrado
          etiqueta="Planes mensuales"
          titulo="Elegí cómo querés entrenar"
          descripcion="Consultá cualquier plan y te respondemos por mail con toda la información."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PLANES_INFO.map((plan) => (
            <CardPlan key={plan.slug} plan={plan} />
          ))}
        </div>
      </div>
    </section>

    <SeccionServicios />
    <SeccionProductosDestacados />
    <PublicidadMarcas />

    {/* Profesores */}
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <EncabezadoSeccion centrado etiqueta="Profesores" titulo="El equipo que te entrena" />
      <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {PROFESORES.map((profesor) => (
          <article key={profesor.nombre} className="tarjeta overflow-hidden">
            <img
              src={profesor.foto}
              alt={`${profesor.nombre}, profe de ${profesor.especialidad.toLowerCase()}`}
              width={480}
              height={600}
              loading="lazy"
              className="aspect-4/5 w-full object-cover"
            />
            <div className="p-4">
              <h3 className="font-sans text-base font-semibold tracking-normal text-white normal-case">{profesor.nombre}</h3>
              <p className="text-sm font-medium text-lima">{profesor.especialidad}</p>
            </div>
          </article>
        ))}
      </div>
    </section>

    {/* Comentarios de clientes (ilustrativos) */}
    <section className="border-t border-borde bg-fondo-alt py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EncabezadoSeccion centrado etiqueta="Testimonios" titulo="Lo que dicen nuestros clientes" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {TESTIMONIOS.map((testimonio) => {
            const [nombre, apellido] = testimonio.nombre.split(" ");
            return (
              <figure key={testimonio.nombre} className="tarjeta p-6">
                <LuQuote className="size-6 text-lima" aria-hidden="true" />
                <blockquote className="mt-4 text-zinc-300">{testimonio.texto}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-superficie-2 text-xs font-bold" aria-hidden="true">
                    {obtenerIniciales(nombre, apellido)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{testimonio.nombre}</span>
                    <span className="block text-xs text-texto-suave">{testimonio.plan}</span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
        <p className="mt-6 text-center text-xs text-texto-suave">Testimonios ilustrativos.</p>
      </div>
    </section>

    {/* Llamado a la acción */}
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-lima/30 bg-lima/5 p-8 sm:p-12 md:flex-row md:items-center">
        <div>
          <h2 className="text-4xl text-white sm:text-5xl">¿Arrancamos?</h2>
          <p className="mt-2 text-zinc-300">Creá tu cuenta y reservá tu primera clase hoy mismo.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/registro" className="btn-primario px-6 py-3">
            Crear cuenta
          </Link>
          <Link to="/contacto" className="btn-secundario px-6 py-3">
            Contactanos
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default Inicio;
