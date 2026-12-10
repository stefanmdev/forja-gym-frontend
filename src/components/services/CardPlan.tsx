import { Link } from "react-router";
import { LuCheck } from "react-icons/lu";
import { formatearPrecio } from "../../utils/formateador";
import type { InfoPlan } from "../../utils/planes";

// Tarjeta de un plan mensual. "Consultar plan" lleva a /planes/:slug (detalle con formulario).
// Hover: borde lima y resplandor en 300 ms; la elevación de 4 px (-translate-y-1) va con
// motion-safe, así no se mueve si el sistema pide reducir el movimiento.
// El plan destacado tiene el borde y el resplandor siempre, y en el hover el resplandor crece.
const CardPlan = ({ plan }: { plan: InfoPlan }) => (
  <article
    className={`tarjeta relative flex flex-col p-7 transition duration-300 hover:border-lima motion-safe:hover:-translate-y-1 ${
      plan.destacado
        ? "border-lima shadow-[0_0_40px_-12px] shadow-lima/40 hover:shadow-[0_0_48px_-8px] hover:shadow-lima/50"
        : "hover:shadow-[0_0_40px_-12px] hover:shadow-lima/40"
    }`}
  >
    {plan.destacado && (
      <span className="absolute -top-3 left-6 rounded-full bg-lima px-3 py-1 text-[11px] font-bold tracking-wider text-fondo uppercase">
        El más elegido
      </span>
    )}
    <h3 className="text-2xl text-white">{plan.nombre}</h3>
    <p className="mt-1 text-sm text-texto-suave">{plan.resumen}</p>
    <p className="mt-6 flex items-baseline gap-1.5">
      <span className={`font-titulo text-5xl font-bold ${plan.destacado ? "text-lima" : "text-white"}`}>
        {formatearPrecio(plan.precio)}
      </span>
      <span className="text-sm text-texto-suave">/ mes</span>
    </p>
    <ul className="mt-6 mb-8 grow space-y-3">
      {plan.incluye.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-300">
          <LuCheck className="mt-0.5 shrink-0 text-lima" aria-hidden="true" /> {item}
        </li>
      ))}
    </ul>
    <Link to={`/planes/${plan.slug}`} className={plan.destacado ? "btn-primario" : "btn-secundario"}>
      Consultar plan
    </Link>
  </article>
);

export default CardPlan;
