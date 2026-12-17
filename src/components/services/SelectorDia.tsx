import { desdeFechaISO, formatearFechaCorta } from "../../utils/formateador";

interface SelectorDiaProps {
  // Fechas en formato "AAAA-MM-DD"
  dias: string[];
  diaElegido: string;
  alElegir: (dia: string) => void;
}

// Botones para elegir el día en la página de reservas
const SelectorDia = ({ dias, diaElegido, alElegir }: SelectorDiaProps) => (
  <div className="mt-8 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Elegir día">
    {dias.map((dia) => {
      const nombreDia = formatearFechaCorta(dia).split(" ")[0];
      const numeroDia = desdeFechaISO(dia).getDate();
      const activo = dia === diaElegido;
      return (
        <button
          key={dia}
          type="button"
          onClick={() => alElegir(dia)}
          aria-pressed={activo}
          className={`flex w-16 shrink-0 flex-col items-center rounded-xl border py-2 transition-colors ${
            activo ? "border-lima bg-lima text-fondo" : "border-borde text-zinc-200 hover:border-zinc-500"
          }`}
        >
          <span className="text-xs font-semibold">{nombreDia}</span>
          <span className="font-titulo text-2xl font-bold">{numeroDia}</span>
        </button>
      );
    })}
  </div>
);

export default SelectorDia;
