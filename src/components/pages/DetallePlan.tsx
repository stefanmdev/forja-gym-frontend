import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router";
import { LuArrowLeft, LuCheck, LuMail } from "react-icons/lu";
import { leerErroresDeCampos, obtenerMensajeError } from "../../helpers/api";
import { enviarConsultaPlan } from "../../helpers/queriesConsultas";
import type { ConsultaPlanFormData } from "../../interfaces/consultaPlan";
import { alertaError, alertaExito } from "../../utils/alertas";
import { claseCampo } from "../../utils/estilos";
import { formatearPrecio } from "../../utils/formateador";
import { PLANES_INFO, buscarPlan, type InfoPlan } from "../../utils/planes";
import { REGEX_NOMBRE, reglasEmail, reglasTelefono } from "../../utils/validaciones";
import { Campo } from "../shared/Campos";
import { FotoPlaceholder } from "../shared/FotoPlaceholder";
import Error404 from "./Error404";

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

const DetallePlan = () => {
  const { slug } = useParams();
  const plan = buscarPlan(slug);

  // Un slug que no es un plan (/planes/cualquiera) muestra la página 404
  if (!plan) return <Error404 />;

  const otrosPlanes = PLANES_INFO.filter((item) => item.slug !== plan.slug);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link to="/#planes" className="inline-flex items-center gap-2 text-sm text-texto-suave hover:text-white">
        <LuArrowLeft aria-hidden="true" /> Volver a planes
      </Link>
      <p className="mt-4 flex items-center gap-3">
        <span className="etiqueta-seccion">Plan mensual</span>
        {plan.destacado && <span className="insignia border-lima/40 bg-lima/10 text-lima">El más elegido</span>}
      </p>
      <h1 className="mt-2 text-5xl text-white sm:text-6xl">{plan.nombre}</h1>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="font-titulo text-5xl font-bold text-lima">{formatearPrecio(plan.precio)}</span>
        <span className="text-texto-suave">/ mes</span>
      </p>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <FotoPlaceholder texto="Foto: sala y clase grupal" className="aspect-video w-full rounded-2xl border border-borde" />

          <h2 className="mt-10 text-2xl text-white">Qué incluye</h2>
          <ul className="mt-4 space-y-3">
            {plan.incluye.map((item) => (
              <li key={item} className="flex items-center gap-3 text-zinc-300">
                <LuCheck className="shrink-0 text-lima" aria-hidden="true" /> {item}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-2xl text-white">Ideal para</h2>
          <p className="mt-3 text-texto-suave">{plan.idealPara}</p>

          <h2 className="mt-10 text-2xl text-white">Otros planes</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {otrosPlanes.map((otro) => (
              <article key={otro.slug} className="tarjeta p-5">
                <h3 className="text-2xl text-white">{otro.nombre}</h3>
                <p className="mt-1 text-sm text-texto-suave">{otro.resumen}</p>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm">
                    <strong className="text-white">{formatearPrecio(otro.precio)}</strong> <span className="text-texto-suave">/ mes</span>
                  </p>
                  <Link to={`/planes/${otro.slug}`} className="btn-secundario px-3 py-1.5">
                    Ver plan
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="tarjeta p-6 lg:sticky lg:top-24">
          <h2 className="text-2xl text-white">Consultá por este plan</h2>
          <p className="mt-1 text-sm text-texto-suave">Dejanos tus datos y te respondemos por mail.</p>

          {/* key: al pasar a otro plan, el formulario arranca de nuevo con ese plan elegido */}
          <FormularioConsulta key={plan.slug} planInicial={plan.slug} />

          <p className="mt-4 flex gap-2 rounded-xl border border-lima/30 bg-lima/5 p-3 text-sm text-zinc-300">
            <LuMail className="mt-0.5 shrink-0 text-lima" aria-hidden="true" />
            Al enviar la consulta te llega una respuesta automática a tu mail.
          </p>
        </aside>
      </div>
    </section>
  );
};

export default DetallePlan;
