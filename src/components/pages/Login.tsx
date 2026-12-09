import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation } from "react-router";
import { useAppContext } from "../../context/AppContext";
import { obtenerMensajeError } from "../../helpers/api";
import { iniciarSesion } from "../../helpers/queriesAuth";
import type { LoginFormData, Usuario } from "../../interfaces/usuarios";
import { alertaError, avisoBreve } from "../../utils/alertas";
import { claseCampo } from "../../utils/estilos";
import { reglasEmail } from "../../utils/validaciones";
import FormularioVerificacion from "../services/FormularioVerificacion";
import { Campo, InputPassword } from "../shared/Campos";
import PanelAutenticacion from "../shared/PanelAutenticacion";

const Login = () => {
  const { usuario, setUsuario } = useAppContext();
  const ubicacion = useLocation();
  // Ruta desde la que llegó (por ejemplo /carrito o /reservas), para volver después del login
  const desde: string | undefined = ubicacion.state?.desde;
  // Si el login responde 403 (cuenta sin verificar), se muestra el formulario del código
  const [emailSinVerificar, setEmailSinVerificar] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>();

  // Con la sesión iniciada no se muestra el login: se vuelve a la ruta de origen,
  // o al panel si es admin. También es la redirección después de ingresar.
  if (usuario) return <Navigate to={desde ?? (usuario.rol === "admin" ? "/admin" : "/")} replace />;

  const ingresar = async ({ email, password }: LoginFormData) => {
    const respuesta = await iniciarSesion(email, password);

    if (respuesta?.status === 403) {
      setEmailSinVerificar(email);
      return;
    }
    if (!respuesta?.ok) {
      alertaError("No pudimos iniciar sesión", await obtenerMensajeError(respuesta, "Email o contraseña incorrectos"));
      return;
    }

    // El backend deja el JWT en la cookie httpOnly y responde { mensaje, usuario }
    const datos: { usuario: Usuario } = await respuesta.json();
    avisoBreve(`¡Hola, ${datos.usuario.nombre}!`);
    // Al guardar el usuario, el Navigate de arriba hace la redirección
    setUsuario(datos.usuario);
  };

  return (
    <PanelAutenticacion titulo="Volvé a entrenar" subtitulo="Reservá clases, seguí tus compras y gestioná tu plan." textoFoto="Foto: sala de musculación">
      {emailSinVerificar ? (
        <FormularioVerificacion email={emailSinVerificar} esperaInicial={0} alVerificar={() => setEmailSinVerificar("")} />
      ) : (
        <>
          <h1 className="text-5xl text-white">Iniciá sesión</h1>
          <p className="mt-2 text-texto-suave">Ingresá con tu email y contraseña.</p>

          <form onSubmit={handleSubmit(ingresar)} className="mt-6 space-y-4" noValidate>
            <Campo id="email" etiqueta="Email" obligatorio error={errors.email}>
              <input id="email" type="email" autoComplete="email" placeholder="nombre@mail.com" className={claseCampo(errors.email)} {...register("email", reglasEmail)} />
            </Campo>
            <Campo id="password" etiqueta="Contraseña" obligatorio error={errors.password}>
              <InputPassword
                id="password"
                autoComplete="current-password"
                error={errors.password}
                registro={register("password", { required: "La contraseña es obligatoria" })}
              />
            </Campo>
            <button type="submit" disabled={isSubmitting} className="btn-primario w-full py-3">
              {isSubmitting ? "Ingresando..." : "Ingresar"}
            </button>
          </form>

          <p className="mt-8 border-t border-borde pt-6 text-center text-sm text-texto-suave">
            ¿No tenés cuenta?{" "}
            <Link to="/registro" className="font-semibold text-lima hover:underline">
              Registrate
            </Link>
          </p>
        </>
      )}
    </PanelAutenticacion>
  );
};

export default Login;
