import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

interface PaginacionProps {
  paginaActual: number;
  totalPaginas: number;
  alCambiarPagina: (pagina: number) => void;
}

// Devuelve las páginas a mostrar: 1 … 4 5 6 … 9
const calcularPaginas = (actual: number, total: number): (number | "…")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, indice) => indice + 1);
  const paginas: (number | "…")[] = [1];
  const desde = Math.max(2, actual - 1);
  const hasta = Math.min(total - 1, actual + 1);
  if (desde > 2) paginas.push("…");
  for (let pagina = desde; pagina <= hasta; pagina++) paginas.push(pagina);
  if (hasta < total - 1) paginas.push("…");
  paginas.push(total);
  return paginas;
};

const Paginacion = ({ paginaActual, totalPaginas, alCambiarPagina }: PaginacionProps) => {
  if (totalPaginas <= 1) return null;

  return (
    <nav aria-label="Paginación" className="flex items-center gap-1.5">
      <button
        type="button"
        className="btn-icono"
        onClick={() => alCambiarPagina(paginaActual - 1)}
        disabled={paginaActual === 1}
        aria-label="Página anterior"
      >
        <LuChevronLeft aria-hidden="true" />
      </button>
      {calcularPaginas(paginaActual, totalPaginas).map((pagina, indice) =>
        pagina === "…" ? (
          <span key={`puntos-${indice}`} className="px-1 text-texto-suave">
            …
          </span>
        ) : (
          <button
            key={pagina}
            type="button"
            onClick={() => alCambiarPagina(pagina)}
            aria-current={pagina === paginaActual ? "page" : undefined}
            className={`btn-icono text-sm font-semibold ${pagina === paginaActual ? "border-lima bg-lima text-fondo hover:text-fondo" : ""}`}
          >
            {pagina}
          </button>
        ),
      )}
      <button
        type="button"
        className="btn-icono"
        onClick={() => alCambiarPagina(paginaActual + 1)}
        disabled={paginaActual === totalPaginas}
        aria-label="Página siguiente"
      >
        <LuChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
};

export default Paginacion;
