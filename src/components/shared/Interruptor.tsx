import type { InputHTMLAttributes } from "react";

interface InterruptorProps extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
}

const Interruptor = ({ etiqueta, className = "", ...propsInput }: InterruptorProps) => (
  <label className={`relative inline-flex cursor-pointer items-center gap-3 text-sm text-zinc-200 ${className}`}>
    <input type="checkbox" className="peer sr-only" {...propsInput} />
    <span
      aria-hidden="true"
      className="relative h-6 w-11 shrink-0 rounded-full bg-zinc-700 transition-colors peer-checked:bg-lima peer-focus-visible:ring-2 peer-focus-visible:ring-lima/40 peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-fondo"
    />
    {etiqueta}
  </label>
);

export default Interruptor;
