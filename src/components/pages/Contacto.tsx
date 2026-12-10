import { useForm, useWatch } from "react-hook-form";
import { LuClock, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { leerErroresDeCampos, obtenerMensajeError } from "../../helpers/api";
import { enviarContacto } from "../../helpers/queriesConsultas";
import type { AsuntoContacto, ContactoFormData } from "../../interfaces/contacto";
import { alertaError, alertaExito } from "../../utils/alertas";
import { DATOS_CONTACTO } from "../../utils/datosGimnasio";
import { claseCampo } from "../../utils/estilos";
import { REGEX_NOMBRE, REGEX_TELEFONO, reglasEmail, validarDigitosTelefono } from "../../utils/validaciones";
import { Campo } from "../shared/Campos";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import { RedesSociales } from "../shared/Footer";
// Mapa simulado en SVG, guardado en el proyecto: no usa APIs de mapas ni servicios externos
import mapaUbicacion from "../../assets/contacto/mapa-ubicacion.svg";

const ASUNTOS: AsuntoContacto[] = ["Consulta general", "Planes", "Clases", "Tienda", "Otro"];
const MAXIMO_MENSAJE = 500;
const CAMPOS_CONTACTO = ["nombreCompleto", "email", "telefono", "asunto", "mensaje"] as const;

// Formulario de contacto "completamente validado" (requisito de la consigna)
const Contacto = () => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactoFormData>({ defaultValues: { asunto: "Consulta general", mensaje: "" } });

  // useWatch (en lugar de watch) funciona bien con React Compiler
  const largoMensaje = useWatch({ control, name: "mensaje" })?.length ?? 0;

  // POST /api/contacto: el backend guarda el mensaje y envía la confirmación por correo.
  // Responde 201 aunque falle el correo (el mensaje queda guardado): se muestra su texto.
  const enviar = async (datos: ContactoFormData) => {
    const respuesta = await enviarContacto(datos);
    if (respuesta?.ok) {
      const { mensaje }: { mensaje: string } = await respuesta.json();
      alertaExito("¡Mensaje enviado!", mensaje);
      // keepFieldsRef: vuelve a los valores iniciales sin desregistrar los inputs. Sin esta opción,
      // con React Compiler los inputs no se vuelven a registrar y el siguiente envío sale vacío.
      reset(undefined, { keepFieldsRef: true });
      return;
    }
    // 400 de express-validator: cada error se muestra debajo de su campo
    const erroresBackend = await leerErroresDeCampos(respuesta);
    erroresBackend.forEach(({ path, msg }) => {
      const campo = CAMPOS_CONTACTO.find((item) => item === path);
      if (campo) setError(campo, { type: "backend", message: msg });
    });
    alertaError("No pudimos enviar el mensaje", await obtenerMensajeError(respuesta, "Probá de nuevo en unos minutos"));
  };

  // Los mismos datos del Footer (utils/datosGimnasio.ts), como texto
  const datosContacto = [
    { icono: LuMapPin, titulo: "Dirección", texto: DATOS_CONTACTO.direccion },
    { icono: LuPhone, titulo: "Celular", texto: DATOS_CONTACTO.celular },
    { icono: LuMail, titulo: "Email", texto: DATOS_CONTACTO.email },
    { icono: LuClock, titulo: "Horarios", texto: DATOS_CONTACTO.horarios.map((item) => `${item.dias}: ${item.horario}`).join(" · ") },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <EncabezadoSeccion
        nivel="h1"
        etiqueta="Contacto"
        titulo="Hablemos"
        descripcion="¿Tenés dudas sobre planes, clases o la tienda? Escribinos y te respondemos a la brevedad."
      />

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handleSubmit(enviar)} className="tarjeta space-y-5 p-6 sm:p-8" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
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
            <Campo id="telefono" etiqueta="Teléfono" error={errors.telefono}>
              <input
                id="telefono"
                type="tel"
                autoComplete="tel"
                placeholder="Ej.: 381 555 1234"
                className={claseCampo(errors.telefono)}
                {...register("telefono", {
                  // Opcional: solo se valida si se completa
                  validate: (valor) =>
                    !valor.trim() || (REGEX_TELEFONO.test(valor) ? validarDigitosTelefono(valor) : "Solo números y espacios"),
                })}
              />
            </Campo>
            <Campo id="asunto" etiqueta="Asunto" obligatorio error={errors.asunto}>
              <select id="asunto" className={claseCampo(errors.asunto)} {...register("asunto", { required: "Elegí un asunto" })}>
                {ASUNTOS.map((asunto) => (
                  <option key={asunto} value={asunto}>
                    {asunto}
                  </option>
                ))}
              </select>
            </Campo>
          </div>
          <Campo id="mensaje" etiqueta="Mensaje" obligatorio error={errors.mensaje}>
            <textarea
              id="mensaje"
              rows={5}
              maxLength={MAXIMO_MENSAJE}
              placeholder="Contanos en qué te podemos ayudar"
              className={claseCampo(errors.mensaje)}
              {...register("mensaje", {
                required: "El mensaje es obligatorio",
                validate: (valor) => valor.trim().length >= 20 || "El mensaje tiene que tener al menos 20 caracteres",
                maxLength: { value: MAXIMO_MENSAJE, message: `Máximo ${MAXIMO_MENSAJE} caracteres` },
              })}
            />
          </Campo>
          <p className="-mt-3 text-xs text-texto-suave">
            {largoMensaje} / {MAXIMO_MENSAJE}
          </p>
          <button type="submit" disabled={isSubmitting} className="btn-primario px-6 py-3">
            {isSubmitting ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>

        <aside className="space-y-6">
          <div className="tarjeta space-y-5 p-6">
            {datosContacto.map(({ icono: Icono, titulo, texto }) => (
              <div key={titulo} className="flex gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-lima/10">
                  <Icono className="size-5 text-lima" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-sans text-base font-semibold tracking-normal text-white normal-case">{titulo}</h2>
                  <p className="text-sm text-texto-suave">{texto}</p>
                </div>
              </div>
            ))}
            <RedesSociales />
          </div>
          <img
            src={mapaUbicacion}
            alt={`Mapa ilustrativo con la ubicación de FORJA GYM: ${DATOS_CONTACTO.direccion}`}
            width={400}
            height={300}
            loading="lazy"
            className="aspect-4/3 w-full rounded-2xl border border-borde object-cover"
          />
        </aside>
      </div>
    </section>
  );
};

export default Contacto;
