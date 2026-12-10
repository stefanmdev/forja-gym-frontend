import { useEffect, type ReactNode } from "react";
import { LuX } from "react-icons/lu";

interface ModalProps {
  titulo: string;
  alCerrar: () => void;
  children: ReactNode;
}

// Ventana modal para los formularios de administración. Se cierra con Escape,
// con la X o haciendo clic afuera.
const Modal = ({ titulo, alCerrar, children }: ModalProps) => {
  useEffect(() => {
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") alCerrar();
    };
    document.addEventListener("keydown", cerrarConEscape);
    // Evita que la página de fondo se desplace mientras el modal está abierto
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", cerrarConEscape);
      document.body.style.overflow = "";
    };
  }, [alCerrar]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onClick={alCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal"
        className="tarjeta my-8 w-full max-w-lg p-6 shadow-2xl"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="titulo-modal" className="text-2xl text-white">
            {titulo}
          </h2>
          <button type="button" onClick={alCerrar} className="btn-icono" aria-label="Cerrar">
            <LuX aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
