import { Link, useParams } from "react-router";
import { LuArrowLeft, LuCheck, LuMail } from "react-icons/lu";
import { formatearPrecio } from "../../utils/formateador";
import { PLANES_INFO, buscarPlan } from "../../utils/planes";
import FormularioConsulta from "../services/FormularioConsulta";
import Error404 from "./Error404";

// Detalle de un plan (/planes/:slug), con el formulario de consulta (requisito de la consigna)
const DetallePlan = () => {
  const { slug } = useParams();
  const plan = buscarPlan(slug);

  // Un slug que no es un plan (/planes/cualquiera) muestra la página 404
  if (!plan) return <Error404 />;

  const otrosPlanes = PLANES_INFO.filter((item) => item.slug !== plan.slug);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link to="/#planes" className="inline-flex items-center gap-2 text-sm text-texto-suave hover:text-white">
        <LuArrowLeft aria-hidden="true" /> Volver a planes
      </Link>
      <p className="mt-4 flex items-center gap-3">
        <span className="etiqueta-seccion">Plan mensual</span>
        {plan.destacado && <span className="insignia border-lima/40 bg-lima/10 text-lima">El más elegido</span>}
      </p>
      <h1 className="mt-2 text-5xl text-white sm:text-6xl">{plan.nombre}</h1>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="font-titulo text-5xl font-bold text-lima">{formatearPrecio(plan.precio)}</span>
        <span className="text-texto-suave">/ mes</span>
      </p>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          {/* key: al pasar a otro plan no queda la foto anterior mientras carga la nueva.
              object-[50%_30%]: el recorte muestra más la parte de arriba, donde están las caras */}
          <img
            key={plan.slug}
            src={plan.foto}
            alt={plan.textoFoto}
            className="aspect-video w-full rounded-2xl border border-borde object-cover object-[50%_30%]"
          />

          <h2 className="mt-10 text-2xl text-white">Qué incluye</h2>
          <ul className="mt-4 space-y-3">
            {plan.incluye.map((item) => (
              <li key={item} className="flex items-center gap-3 text-zinc-300">
                <LuCheck className="shrink-0 text-lima" aria-hidden="true" /> {item}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-2xl text-white">Ideal para</h2>
          <p className="mt-3 text-texto-suave">{plan.idealPara}</p>

          <h2 className="mt-10 text-2xl text-white">Otros planes</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {otrosPlanes.map((otro) => (
              <article key={otro.slug} className="tarjeta p-5">
                <h3 className="text-2xl text-white">{otro.nombre}</h3>
                <p className="mt-1 text-sm text-texto-suave">{otro.resumen}</p>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm">
                    <strong className="text-white">{formatearPrecio(otro.precio)}</strong> <span className="text-texto-suave">/ mes</span>
                  </p>
                  <Link to={`/planes/${otro.slug}`} className="btn-secundario px-3 py-1.5">
                    Ver plan
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="tarjeta p-6 lg:sticky lg:top-24">
          <h2 className="text-2xl text-white">Consultá por este plan</h2>
          <p className="mt-1 text-sm text-texto-suave">Dejanos tus datos y te respondemos por mail.</p>

          {/* key: al pasar a otro plan, el formulario arranca de nuevo con ese plan elegido */}
          <FormularioConsulta key={plan.slug} planInicial={plan.slug} />

          <p className="mt-4 flex gap-2 rounded-xl border border-lima/30 bg-lima/5 p-3 text-sm text-zinc-300">
            <LuMail className="mt-0.5 shrink-0 text-lima" aria-hidden="true" />
            Al enviar la consulta te llega una respuesta automática a tu mail.
          </p>
        </aside>
      </div>
    </section>
  );
};

export default DetallePlan;
