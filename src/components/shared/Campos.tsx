import { useState, type ReactNode } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { LuCircleAlert, LuEye, LuEyeOff } from "react-icons/lu";
import { claseCampo } from "../../utils/estilos";

// Componentes chicos para que todos los formularios tengan el mismo aspecto.

export const MensajeCampo = ({ error }: { error?: FieldError }) =>
  error?.message ? (
    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
      <LuCircleAlert aria-hidden="true" className="shrink-0" /> {error.message}
    </p>
  ) : null;

interface CampoProps {
  id: string;
  etiqueta: string;
  error?: FieldError;
  obligatorio?: boolean;
  ayuda?: string;
  children: ReactNode;
}

// Etiqueta + control + mensaje de error o de ayuda
export const Campo = ({ id, etiqueta, error, obligatorio = false, ayuda, children }: CampoProps) => (
  <div>
    <label htmlFor={id} className="campo-label">
      {etiqueta} {obligatorio ? <span className="text-lima">*</span> : <span className="text-xs font-normal text-texto-suave">(opcional)</span>}
    </label>
    {children}
    {error ? <MensajeCampo error={error} /> : ayuda && <p className="mt-1.5 text-xs text-texto-suave">{ayuda}</p>}
  </div>
);

interface InputPasswordProps {
  id: string;
  registro: UseFormRegisterReturn;
  error?: FieldError;
  autoComplete: string;
}

// Contraseña con el botón para mostrarla u ocultarla (solo frontend, decisión del grupo)
export const InputPassword = ({ id, registro, error, autoComplete }: InputPasswordProps) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        className={`${claseCampo(error)} pr-11`}
        placeholder="••••••••"
        aria-invalid={error ? "true" : "false"}
        {...registro}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-texto-suave hover:text-white"
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        {visible ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
      </button>
    </div>
  );
};
