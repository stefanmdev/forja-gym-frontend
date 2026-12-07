import type { FieldError } from "react-hook-form";

// Clases del input según tenga error o no (las clases "campo" están en index.css)
export const claseCampo = (error?: FieldError) => `campo ${error ? "campo-error" : ""}`;

// Estilo de los enlaces del menú según estén activos (NavLink)
export const claseEnlaceMenu = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition-colors ${isActive ? "font-semibold text-white" : "text-texto-suave hover:text-white"}`;
