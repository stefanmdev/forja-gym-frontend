import { useForm } from "react-hook-form";
import { leerErroresDeCampos, obtenerMensajeError } from "../../helpers/api";
import { enviarConsultaPlan } from "../../helpers/queriesConsultas";
import type { ConsultaPlanFormData } from "../../interfaces/consultaPlan";
import { alertaError, alertaExito } from "../../utils/alertas";
import { claseCampo } from "../../utils/estilos";
import { PLANES_INFO, type InfoPlan } from "../../utils/planes";
import { REGEX_NOMBRE, reglasEmail, reglasTelefono } from "../../utils/validaciones";
import { Campo } from "../shared/Campos";

const CAMPOS_CONSULTA = ["nombreCompleto", "email", "telefono", "plan", "mensaje"] as const;

// Formulario de consulta (requisito de la consigna). Arranca con el plan de la página.
const FormularioConsulta = ({ planInicial }: { planInicial: InfoPlan["slug"] }) => {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ConsultaPlanFormData>({ defaultValues: { plan: planInicial } });

  // POST /api/consultas-planes: el backend guarda la consulta y responde automáticamente
  // por mail (requisito de la consigna). Responde 201 aunque falle el correo.
  const enviar = async (datos: ConsultaPlanFormData) => {
    const respuesta = await enviarConsultaPlan(datos);
    if (respuesta?.ok) {
      const { mensaje }: { mensaje: string } = await respuesta.json();
      alertaExito("¡Consulta enviada!", mensaje);
      // keepFieldsRef: vuelve a los valores iniciales sin desregistrar los inputs. Sin esta opción,
      // con React Compiler los inputs no se vuelven a registrar y el siguiente envío sale vacío.
      reset(undefined, { keepFieldsRef: true });
      return;
    }
    const erroresBackend = await leerErroresDeCampos(respuesta);
    erroresBackend.forEach(({ path, msg }) => {
      const campo = CAMPOS_CONSULTA.find((item) => item === path);
      if (campo) setError(campo, { type: "backend", message: msg });
    });
    alertaError("No pudimos enviar la consulta", await obtenerMensajeError(respuesta, "Probá de nuevo en unos minutos"));
  };

  return (
    <form onSubmit={handleSubmit(enviar)} className="mt-6 space-y-4" noValidate>
      <Campo id="nombreCompleto" etiqueta="Nombre y apellido" obligatorio error={errors.nombreCompleto}>
        <input
          id="nombreCompleto"
          autoComplete="name"
          placeholder="Tu nombre completo"
          className={claseCampo(errors.nombreCompleto)}
          {...register("nombreCompleto", {
            required: "El nombre es obligatorio",
            minLength: { value: 3, message: "Ingresá al menos 3 caracteres" },
            maxLength: { value: 80, message: "Máximo 80 caracteres" },
            pattern: { value: REGEX_NOMBRE, message: "Solo letras y espacios" },
            setValueAs: (valor: string) => valor.trim(),
          })}
        />
      </Campo>
      <Campo id="email" etiqueta="Email" obligatorio error={errors.email}>
        <input id="email" type="email" autoComplete="email" placeholder="nombre@mail.com" className={claseCampo(errors.email)} {...register("email", reglasEmail)} />
      </Campo>
      <Campo id="telefono" etiqueta="Teléfono" obligatorio error={errors.telefono}>
        <input id="telefono" type="tel" autoComplete="tel" placeholder="Ej.: 381 555 1234" className={claseCampo(errors.telefono)} {...register("telefono", reglasTelefono)} />
      </Campo>
      <Campo id="plan" etiqueta="Plan" obligatorio error={errors.plan}>
        <select id="plan" className={claseCampo(errors.plan)} {...register("plan", { required: "Elegí un plan" })}>
          {PLANES_INFO.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.nombre}
            </option>
          ))}
        </select>
      </Campo>
      <Campo id="mensaje" etiqueta="Mensaje" error={errors.mensaje}>
        <textarea
          id="mensaje"
          rows={4}
          placeholder="¿Algo que quieras contarnos?"
          className={claseCampo(errors.mensaje)}
          {...register("mensaje", { maxLength: { value: 500, message: "Máximo 500 caracteres" } })}
        />
      </Campo>
      <button type="submit" disabled={isSubmitting} className="btn-primario w-full py-3">
        {isSubmitting ? "Enviando..." : "Enviar consulta"}
      </button>
    </form>
  );
};

export default FormularioConsulta;
