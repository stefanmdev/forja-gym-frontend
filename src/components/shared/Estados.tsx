import type { ReactNode } from "react";
import { LuCircleAlert, LuLoaderCircle, LuRefreshCw, LuSearch } from "react-icons/lu";

// Estados reutilizables de cualquier listado: cargando, error y sin resultados.

export const Cargando = ({ texto = "Cargando..." }: { texto?: string }) => (
  <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-texto-suave">
    <LuLoaderCircle className="size-9 animate-spin text-lima" aria-hidden="true" />
    <p className="text-sm">{texto}</p>
  </div>
);

interface MensajeErrorProps {
  mensaje: string;
  alReintentar?: () => void;
}

export const MensajeError = ({ mensaje, alReintentar }: MensajeErrorProps) => (
  <div role="alert" className="tarjeta flex flex-col items-center gap-3 border-red-500/40 px-6 py-10 text-center">
    <LuCircleAlert className="size-8 text-red-400" aria-hidden="true" />
    <p className="max-w-md text-sm text-zinc-300">{mensaje}</p>
    {alReintentar && (
      <button type="button" onClick={alReintentar} className="btn-secundario">
        <LuRefreshCw aria-hidden="true" /> Reintentar
      </button>
    )}
  </div>
);

export const SinResultados = ({ titulo, children }: { titulo: string; children?: ReactNode }) => (
  <div className="tarjeta flex flex-col items-center gap-2 px-6 py-12 text-center">
    <LuSearch className="size-8 text-texto-suave" aria-hidden="true" />
    <p className="font-semibold text-zinc-200">{titulo}</p>
    {children && <div className="text-sm text-texto-suave">{children}</div>}
  </div>
);
