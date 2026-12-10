import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router";
import { LuInfo } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { leerErroresDeCampos, obtenerMensajeError } from "../../helpers/api";
import { registrarUsuario } from "../../helpers/queriesAuth";
import type { RegistroFormData } from "../../interfaces/usuarios";
import { alertaError } from "../../utils/alertas";
import { claseCampo } from "../../utils/estilos";
import { OPCIONES_PLAN } from "../../utils/planes";
import { reglasEmail, reglasNombre, reglasPassword, reglasTelefono } from "../../utils/validaciones";
import FormularioVerificacion from "../services/FormularioVerificacion";
import { Campo, InputPassword } from "../shared/Campos";
import PanelAutenticacion from "../shared/PanelAutenticacion";

const CAMPOS_REGISTRO = ["nombre", "apellido", "email", "telefono", "plan", "password"] as const;

const Registro = () => {
  const { usuario } = useAppContext();
  const navegacion = useNavigate();
  // Paso 2: después del 201 se pide el código que llegó por mail
  const [emailRegistrado, setEmailRegistrado] = useState("");
  const [mensajeRegistro, setMensajeRegistro] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistroFormData>({ defaultValues: { plan: "sin-plan" } });

  if (usuario) return <Navigate to="/" replace />;

  // ✅ Integración real con POST /api/auth/registro
  const registrarse = async (datos: RegistroFormData) => {
    // La confirmación de contraseña queda solo en el frontend (decisión del grupo)
    const respuesta = await registrarUsuario({
      nombre: datos.nombre,
      apellido: datos.apellido,
      email: datos.email,
      telefono: datos.telefono,
      plan: datos.plan,
      password: datos.password,
    });

    if (respuesta?.ok) {
      const { mensaje } = await respuesta.json();
      setMensajeRegistro(mensaje);
      setEmailRegistrado(datos.email);
      // El paso de verificación es más corto: se vuelve arriba para que se vea
      window.scrollTo({ top: 0 });
      return;
    }

    // 400 de express-validator: cada error se muestra debajo de su campo
    const erroresBackend = await leerErroresDeCampos(respuesta);
    erroresBackend.forEach(({ path, msg }) => {
      const campo = CAMPOS_REGISTRO.find((item) => item === path);
      if (campo) setError(campo, { type: "backend", message: msg });
    });
    alertaError("No pudimos crear la cuenta", await obtenerMensajeError(respuesta, "Revisá los datos e intentá de nuevo"));
  };

  return (
    <PanelAutenticacion titulo="Sumate a Forja" subtitulo="Creá tu cuenta para reservar clases online y comprar en la tienda." textoFoto="Foto: clase grupal">
      {emailRegistrado ? (
        <>
          {mensajeRegistro && (
            <p role="status" className="mb-6 flex gap-2 rounded-xl border border-lima/30 bg-lima/5 p-3 text-sm text-zinc-300">
              <LuInfo className="mt-0.5 shrink-0 text-lima" aria-hidden="true" /> {mensajeRegistro}
            </p>
          )}
          <FormularioVerificacion email={emailRegistrado} alVerificar={() => navegacion("/login")} />
        </>
      ) : (
        <>
          <h1 className="text-5xl text-white">Creá tu cuenta</h1>
          <p className="mt-2 text-texto-suave">Completá tus datos. Te lleva menos de un minuto.</p>

          <form onSubmit={handleSubmit(registrarse)} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="nombre" etiqueta="Nombre" obligatorio error={errors.nombre}>
                <input id="nombre" autoComplete="given-name" className={claseCampo(errors.nombre)} {...register("nombre", reglasNombre("nombre"))} />
              </Campo>
              <Campo id="apellido" etiqueta="Apellido" obligatorio error={errors.apellido}>
                <input id="apellido" autoComplete="family-name" className={claseCampo(errors.apellido)} {...register("apellido", reglasNombre("apellido"))} />
              </Campo>
            </div>
            <Campo id="email" etiqueta="Email" obligatorio error={errors.email}>
              <input id="email" type="email" autoComplete="email" placeholder="nombre@mail.com" className={claseCampo(errors.email)} {...register("email", reglasEmail)} />
            </Campo>
            <Campo id="telefono" etiqueta="Teléfono" obligatorio error={errors.telefono}>
              <input id="telefono" type="tel" autoComplete="tel" placeholder="Ej.: 381 555 1234" className={claseCampo(errors.telefono)} {...register("telefono", reglasTelefono)} />
            </Campo>
            <Campo id="plan" etiqueta="Plan" obligatorio error={errors.plan} ayuda='Si todavía no contrataste, elegí "Sin plan".'>
              <select id="plan" className={claseCampo(errors.plan)} {...register("plan", { required: "El plan es obligatorio" })}>
                {OPCIONES_PLAN.map(([valor, nombre]) => (
                  <option key={valor} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo id="password" etiqueta="Contraseña" obligatorio error={errors.password} ayuda="Mínimo 8 caracteres, con letras y números.">
              <InputPassword id="password" autoComplete="new-password" error={errors.password} registro={register("password", reglasPassword)} />
            </Campo>
            <Campo id="confirmarPassword" etiqueta="Confirmar contraseña" obligatorio error={errors.confirmarPassword}>
              <InputPassword
                id="confirmarPassword"
                autoComplete="new-password"
                error={errors.confirmarPassword}
                registro={register("confirmarPassword", {
                  required: "Repetí la contraseña",
                  validate: (valor) => valor === getValues("password") || "Las contraseñas no coinciden",
                })}
              />
            </Campo>
            <button type="submit" disabled={isSubmitting} className="btn-primario w-full py-3">
              {isSubmitting ? "Creando la cuenta..." : "Crear cuenta"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-texto-suave">
            ¿Ya tenés cuenta?{" "}
            <Link to="/login" className="font-semibold text-lima hover:underline">
              Iniciá sesión
            </Link>
          </p>
        </>
      )}
    </PanelAutenticacion>
  );
};

export default Registro;
