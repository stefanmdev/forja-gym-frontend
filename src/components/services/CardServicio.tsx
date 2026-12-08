import type { ReactNode } from "react";
import type { Servicio } from "../../interfaces/servicios";
import Imagen from "../shared/FotoPlaceholder";

interface CardServicioProps {
  servicio: Servicio;
  // Contenido extra al pie (en el panel de admin: estado y botones)
  children?: ReactNode;
}

const CardServicio = ({ servicio, children }: CardServicioProps) => (
  <article className="tarjeta flex flex-col overflow-hidden">
    <Imagen
      key={servicio.imagen}
      src={servicio.imagen}
      alt={servicio.nombre}
      className="h-40 w-full"
      textoAlternativo={`Foto: ${servicio.nombre.toLowerCase()}`}
    />
    <div className="flex grow flex-col p-5">
      <h3 className="font-sans text-lg font-semibold tracking-normal text-white normal-case">{servicio.nombre}</h3>
      <p className="mt-2 grow text-sm text-texto-suave">{servicio.descripcion}</p>
      {children}
    </div>
  </article>
);

export default CardServicio;
