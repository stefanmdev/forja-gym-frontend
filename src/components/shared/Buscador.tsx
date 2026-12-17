import { useState, type FormEvent } from "react";
import { LuSearch } from "react-icons/lu";

interface BuscadorProps {
  etiqueta: string;
  placeholder: string;
  alBuscar: (termino: string) => void;
  maxLength?: number;
  // Clases de Tailwind para el ancho, que cambia según la página
  className?: string;
  anchoCampo?: string;
}

// Buscador de los listados. El texto cambia con cada tecla y queda acá; la página recibe
// el término recién al enviar el formulario, así se hace una sola consulta por búsqueda.
const Buscador = ({ etiqueta, placeholder, alBuscar, maxLength, className = "", anchoCampo = "" }: BuscadorProps) => {
  const [texto, setTexto] = useState("");

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    alBuscar(texto.trim());
  };

  return (
    <form onSubmit={enviar} role="search" className={`flex gap-2 ${className}`}>
      <div className={`relative grow ${anchoCampo}`}>
        <LuSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
        <input
          type="search"
          aria-label={etiqueta}
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          className="campo pl-9"
        />
      </div>
      <button type="submit" className="btn-secundario">
        Buscar
      </button>
    </form>
  );
};

export default Buscador;
