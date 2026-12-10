import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuMailCheck } from "react-icons/lu";
import { obtenerMensajeError } from "../../helpers/api";
import { reenviarCodigo, verificarCorreo } from "../../helpers/queriesAuth";
import { alertaError, alertaExito } from "../../utils/alertas";
import { claseCampo } from "../../utils/estilos";
import { MensajeCampo } from "../shared/Campos";

interface FormularioVerificacionProps {
  email: string;
  alVerificar: () => void;
  // Segundos hasta poder reenviar. Después del registro el código se acaba de enviar (60);
  // desde el login puede ser viejo o haber vencido, así que se puede pedir otro enseguida (0).
  esperaInicial?: number;
}

const SEGUNDOS_ESPERA = 60;

// Pantalla para ingresar el código de 6 dígitos que llega por mail.
// Se usa después del registro y cuando el login responde 403 (cuenta sin verificar).
// No tiene ruta propia: es un paso dentro de /registro y de /login.
const FormularioVerificacion = ({ email, alVerificar, esperaInicial = SEGUNDOS_ESPERA }: FormularioVerificacionProps) => {
  const [segundos, setSegundos] = useState(esperaInicial);
  const [reenviando, setReenviando] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ codigo: string }>();

  // Cuenta regresiva para habilitar "Reenviar código" (60 segundos entre envíos)
  useEffect(() => {
    if (segundos <= 0) return;
    const temporizador = setTimeout(() => setSegundos(segundos - 1), 1000);
    return () => clearTimeout(temporizador);
  }, [segundos]);

  const verificar = async ({ codigo }: { codigo: string }) => {
    const respuesta = await verificarCorreo(email, codigo);
    if (respuesta?.ok) {
      alertaExito("¡Cuenta verificada!", "Ya podés iniciar sesión.");
      alVerificar();
      return;
    }
    alertaError("No pudimos verificar la cuenta", await obtenerMensajeError(respuesta, "El código no es válido"));
  };

  const reenviar = async () => {
    setReenviando(true);
    const respuesta = await reenviarCodigo(email);
    setReenviando(false);
    if (respuesta?.ok) {
      setSegundos(SEGUNDOS_ESPERA);
      alertaExito("Código enviado", "Revisá tu correo (y la carpeta de spam).");
      return;
    }
    alertaError("No se pudo reenviar", await obtenerMensajeError(respuesta, "Probá de nuevo en un minuto"));
  };

  return (
    <div>
      <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-lima/10">
        <LuMailCheck className="size-6 text-lima" aria-hidden="true" />
      </div>
      <h1 className="text-4xl text-white">Verificá tu correo</h1>
      <p className="mt-2 text-texto-suave">
        {esperaInicial > 0 ? "Te enviamos un código de 6 dígitos a " : "Tu cuenta todavía no está verificada. Ingresá el código que enviamos a "}
        <strong className="text-white">{email}</strong>
        {esperaInicial > 0 ? ". Vence en 15 minutos." : " o pedí uno nuevo (vence a los 15 minutos)."}
      </p>

      <form onSubmit={handleSubmit(verificar)} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="codigo" className="campo-label">
            Código de verificación <span className="text-lima">*</span>
          </label>
          <input
            id="codigo"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className={`${claseCampo(errors.codigo)} text-center font-mono text-2xl tracking-[0.5em]`}
            {...register("codigo", {
              required: "Ingresá el código que te llegó por mail",
              pattern: { value: /^\d{6}$/, message: "El código tiene 6 números" },
            })}
          />
          <MensajeCampo error={errors.codigo} />
        </div>
        <button type="submit" className="btn-primario w-full" disabled={isSubmitting}>
          {isSubmitting ? "Verificando..." : "Verificar cuenta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-texto-suave">
        ¿No te llegó?{" "}
        <button
          type="button"
          onClick={reenviar}
          disabled={segundos > 0 || reenviando}
          className="font-semibold text-lima hover:underline disabled:cursor-not-allowed disabled:text-texto-suave disabled:no-underline"
        >
          {segundos > 0 ? `Reenviar código en ${segundos} s` : reenviando ? "Enviando..." : "Reenviar código"}
        </button>
      </p>
    </div>
  );
};

export default FormularioVerificacion;
