import { LuDumbbell } from "react-icons/lu";
import { MARCAS } from "../../utils/datosGimnasio";

// Publicidad de las marcas con las que trabaja el gimnasio (requisito de la consigna).
// Va debajo de los productos destacados, con el mismo fondo, como en el mockup.
const PublicidadMarcas = () => (
  <section aria-labelledby="titulo-marcas" className="border-b border-borde bg-fondo-alt pb-20">
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="border-t border-borde pt-10">
        <h2 id="titulo-marcas" className="text-center font-sans text-xs font-semibold tracking-[0.2em] text-texto-suave">
          Marcas con las que trabajamos
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {MARCAS.map((marca) => (
            <li
              key={marca}
              className="flex items-center justify-center gap-2 rounded-xl border border-borde py-4 font-titulo text-lg font-bold tracking-wider text-zinc-400 transition-colors hover:border-lima/40 hover:text-white"
            >
              <LuDumbbell className="size-4 text-lima" aria-hidden="true" /> {marca}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default PublicidadMarcas;
