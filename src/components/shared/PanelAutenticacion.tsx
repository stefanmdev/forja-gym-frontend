import type { ReactNode } from "react";
import { FotoPlaceholder } from "./FotoPlaceholder";

interface PanelAutenticacionProps {
  titulo: string;
  subtitulo: string;
  textoFoto: string;
  children: ReactNode;
}

// Diseño compartido por Login y Registro: foto con frase a la izquierda y formulario a la derecha
const PanelAutenticacion = ({ titulo, subtitulo, textoFoto, children }: PanelAutenticacionProps) => (
  <section className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
    <div className="relative hidden flex-col justify-end overflow-hidden border-r border-borde p-10 lg:flex">
      <FotoPlaceholder texto={textoFoto} className="absolute inset-0 items-start justify-start p-6" />
      <div className="relative">
        <p className="etiqueta-seccion">Forja Gym</p>
        <p className="mt-3 font-titulo text-7xl leading-[0.95] font-bold text-white uppercase [font-stretch:condensed]">{titulo}</p>
        <p className="mt-4 max-w-sm text-lg text-texto-suave">{subtitulo}</p>
      </div>
    </div>
    <div className="flex items-center justify-center px-4 py-12 sm:px-8">
      <div className="w-full max-w-md">{children}</div>
    </div>
  </section>
);

export default PanelAutenticacion;
