import { useState } from "react";
import { LuCamera } from "react-icons/lu";

// Recuadro gris para las fotos reales, igual que en los mockups
export const FotoPlaceholder = ({ texto = "Foto", className = "" }: { texto?: string; className?: string }) => (
  <div
    className={`flex items-center justify-center gap-2 bg-linear-to-b from-superficie-2 to-superficie text-xs text-texto-suave ${className}`}
  >
    <LuCamera aria-hidden="true" className="size-4 shrink-0" />
    <span className="text-center">{texto}</span>
  </div>
);

interface ImagenProps {
  src: string;
  alt: string;
  className?: string;
  textoAlternativo?: string;
}

// Muestra la imagen del backend. Si la URL no carga, muestra el recuadro de reemplazo.
const Imagen = ({ src, alt, className = "", textoAlternativo = "Imagen no disponible" }: ImagenProps) => {
  const [conError, setConError] = useState(false);

  if (!src || conError) {
    return <FotoPlaceholder texto={textoAlternativo} className={className} />;
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setConError(true)} className={`object-cover ${className}`} />;
};

export default Imagen;
