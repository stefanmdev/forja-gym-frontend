import type { ReactNode } from "react";
// Foto ilustrativa de Unsplash (Licencia Unsplash), guardada en el proyecto
import fotoSala from "../../assets/autenticacion/sala-musculacion.webp";

interface PanelAutenticacionProps {
  titulo: string;
  subtitulo: string;
  children: ReactNode;
}

// Diseño compartido por Login y Registro: foto con frase a la izquierda y formulario a la derecha
const PanelAutenticacion = ({ titulo, subtitulo, children }: PanelAutenticacionProps) => (
  <section className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
    <div className="relative hidden flex-col justify-end overflow-hidden border-r border-borde p-10 lg:flex">
      {/* Foto decorativa (alt vacío) con un degradado oscuro encima para que el texto se lea bien */}
      <img src={fotoSala} alt="" width={960} height={1200} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-fondo via-fondo/75 to-fondo/30" aria-hidden="true" />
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
