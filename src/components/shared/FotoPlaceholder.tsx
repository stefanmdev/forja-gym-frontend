import { useState } from "react";
import sinImagen from "../../assets/sin-imagen.svg";

interface ImagenProps {
  src: string;
  alt: string;
  className?: string;
  textoAlternativo?: string;
}

// Muestra la imagen del backend (Cloudinary). Si no tiene o la URL no carga, muestra una
// imagen local de respaldo (cámara tachada): es un archivo del proyecto, así que se ve
// aunque Cloudinary no responda.
const Imagen = ({ src, alt, className = "", textoAlternativo = "Imagen no disponible" }: ImagenProps) => {
  const [conError, setConError] = useState(false);

  if (!src || conError) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt ? `${alt} (sin imagen)` : undefined}
        className={`flex flex-col items-center justify-center gap-1 bg-linear-to-b from-superficie-2 to-superficie text-xs text-texto-suave ${className}`}
      >
        <img src={sinImagen} alt="" className="size-1/3 max-h-12 max-w-12" />
        {textoAlternativo && <span className="text-center">{textoAlternativo}</span>}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setConError(true)} className={`object-cover ${className}`} />;
};

export default Imagen;
