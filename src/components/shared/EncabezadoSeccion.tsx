import type { ReactNode } from "react";

interface EncabezadoSeccionProps {
  etiqueta: string;
  titulo: string;
  descripcion?: ReactNode;
  centrado?: boolean;
  // El h1 se usa una sola vez por página; las secciones internas usan h2
  nivel?: "h1" | "h2";
}

const EncabezadoSeccion = ({ etiqueta, titulo, descripcion, centrado = false, nivel = "h2" }: EncabezadoSeccionProps) => {
  const Titulo = nivel;
  return (
    <header className={centrado ? "mx-auto max-w-2xl text-center" : ""}>
      <p className="etiqueta-seccion">{etiqueta}</p>
      <Titulo className="mt-2 text-4xl text-white sm:text-5xl">{titulo}</Titulo>
      {descripcion && <p className="mt-3 text-texto-suave">{descripcion}</p>}
    </header>
  );
};

export default EncabezadoSeccion;
