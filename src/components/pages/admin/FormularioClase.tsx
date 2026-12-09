import { useEffect, useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { leerErroresDeCampos, obtenerMensajeError } from "../../../helpers/api";
import { crearClase, editarClase } from "../../../helpers/queriesClases";
import { listarServicios } from "../../../helpers/queriesServicios";
import type { Clase, ClaseFormData } from "../../../interfaces/clases";
import type { ListadoServicios, Servicio } from "../../../interfaces/servicios";
import { alertaError, alertaExito } from "../../../utils/alertas";
import { claseCampo } from "../../../utils/estilos";
import { claseYaEmpezo, fechaHoy } from "../../../utils/formateador";
import { Campo } from "../../shared/Campos";
import { Cargando, MensajeError } from "../../shared/Estados";

interface FormularioClaseProps {
  clase?: Clase;
  alGuardar: () => void;
  alCancelar: () => void;
}

const CAMPOS_CLASE = new Set<string>(["servicio", "profesor", "fecha", "horario", "cupoMaximo"]);

const esCampoClase = (campo: string): campo is Path<ClaseFormData> => CAMPOS_CLASE.has(campo);

// POST y PUT /api/clases con la API real. Mismas reglas que validarClase.js.
// El select de servicios sale de GET /api/servicios.
const FormularioClase = ({ clase, alGuardar, alCancelar }: FormularioClaseProps) => {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState("");
  const [recargaServicios, setRecargaServicios] = useState(0);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ClaseFormData>({
    defaultValues: {
      servicio: clase?.servicio._id ?? "",
      profesor: clase?.profesor ?? "",
      fecha: clase?.fecha ?? fechaHoy(),
      horario: clase?.horario ?? "",
      cupoMaximo: clase?.cupoMaximo ?? 20,
    },
  });

  useEffect(() => {
    let vigente = true;
    const cargarServicios = async () => {
      setCargandoServicios(true);
      try {
        // Hasta 100 servicios: alcanza de sobra para un gimnasio
        const respuesta = await listarServicios({ limite: 100 });
        if (!vigente) return;
        if (respuesta?.ok) {
          const datos: ListadoServicios = await respuesta.json();
          if (!vigente) return;
          setServicios(datos.servicios);
          if (!clase && !getValues("servicio") && datos.servicios[0]) {
            setValue("servicio", datos.servicios[0]._id);
          }
          setErrorServicios("");
        } else {
          setErrorServicios(await obtenerMensajeError(respuesta, "No se pudieron cargar los servicios"));
        }
      } catch (errorCarga) {
        console.error(errorCarga);
        if (vigente) setErrorServicios("No se pudieron cargar los servicios. Intentá nuevamente.");
      } finally {
        if (vigente) setCargandoServicios(false);
      }
    };
    void cargarServicios();
    return () => {
      vigente = false;
    };
  }, [clase, getValues, recargaServicios, setValue]);

  const guardar = async (datos: ClaseFormData) => {
    try {
      const respuesta = clase ? await editarClase(clase._id, datos) : await crearClase(datos);
      if (respuesta?.ok) {
        alertaExito(clase ? "Clase actualizada" : "Clase creada");
        alGuardar();
        return;
      }
      const erroresBackend = await leerErroresDeCampos(respuesta);
      erroresBackend.forEach(({ path, msg }) => {
        if (path && esCampoClase(path)) setError(path, { message: msg });
      });
      alertaError("No se pudo guardar la clase", await obtenerMensajeError(respuesta, "Revisá los datos"));
    } catch (errorGuardado) {
      console.error(errorGuardado);
      alertaError("No se pudo guardar la clase", "Ocurrió un error inesperado. Intentá nuevamente.");
    }
  };

  // Si la clase editada usa un servicio que ya no existe, se agrega como opción para no perderlo
  const servicioFaltante = clase && !servicios.some((servicio) => servicio._id === clase.servicio._id) ? clase.servicio : null;

  // El formulario se muestra cuando ya están las opciones: así el select arranca con el servicio de la clase
  if (cargandoServicios) return <Cargando texto="Cargando servicios..." />;
  if (errorServicios) {
    return (
      <MensajeError
        mensaje={errorServicios}
        alReintentar={() => setRecargaServicios((valor) => valor + 1)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(guardar)} className="space-y-4" noValidate>
      <Campo id="servicio" etiqueta="Servicio" obligatorio error={errors.servicio}>
        <select id="servicio" className={claseCampo(errors.servicio)} {...register("servicio", { required: "Elegí el servicio de la clase" })}>
          <option value="">Elegí un servicio</option>
          {servicioFaltante && <option value={servicioFaltante._id}>{servicioFaltante.nombre}</option>}
          {servicios.map((servicio) => (
            <option key={servicio._id} value={servicio._id}>
              {servicio.nombre}
            </option>
          ))}
        </select>
      </Campo>
      {servicios.length === 0 && (
        <p className="text-sm text-amber-300">No hay servicios cargados: primero creá uno en «Servicios».</p>
      )}
      <Campo id="profesor" etiqueta="Profesor/a" obligatorio error={errors.profesor}>
        <input
          id="profesor"
          placeholder="Nombre y apellido"
          className={claseCampo(errors.profesor)}
          {...register("profesor", {
            required: "El profesor es obligatorio",
            setValueAs: (valor: string) => valor.trim(),
            minLength: { value: 3, message: "El nombre del profesor debe tener entre 3 y 60 caracteres" },
            maxLength: { value: 60, message: "El nombre del profesor debe tener entre 3 y 60 caracteres" },
          })}
        />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="fecha" etiqueta="Fecha" obligatorio error={errors.fecha}>
          <input id="fecha" type="date" min={fechaHoy()} className={claseCampo(errors.fecha)} {...register("fecha", { required: "La fecha es obligatoria" })} />
        </Campo>
        <Campo id="horario" etiqueta="Hora" obligatorio error={errors.horario}>
          <input
            id="horario"
            type="time"
            className={claseCampo(errors.horario)}
            {...register("horario", {
              required: "Elegí un horario",
              // Fecha y horario juntos tienen que ser futuros (hora de Argentina)
              validate: (horario) => !claseYaEmpezo(getValues("fecha"), horario) || "Elegí una fecha y un horario futuros",
            })}
          />
        </Campo>
      </div>
      <Campo
        id="cupoMaximo"
        etiqueta="Cupo máximo"
        obligatorio
        ayuda="Cantidad de personas que pueden reservar."
        error={errors.cupoMaximo}
      >
        <input
          id="cupoMaximo"
          type="number"
          min="1"
          max="100"
          step="1"
          className={claseCampo(errors.cupoMaximo)}
          {...register("cupoMaximo", {
            valueAsNumber: true,
            validate: (cupo) => (Number.isInteger(cupo) && cupo >= 1 && cupo <= 100) || "El cupo debe ser un número entero entre 1 y 100",
          })}
        />
      </Campo>
      {clase && clase.cantidadInscriptos > 0 && (
        <p className="text-sm text-texto-suave">
          Esta clase tiene {clase.cantidadInscriptos} inscriptos: el cupo no puede ser menor que esa cantidad.
        </p>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={alCancelar} className="btn-secundario">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primario">
          {isSubmitting ? "Guardando..." : clase ? "Guardar cambios" : "Guardar clase"}
        </button>
      </div>
    </form>
  );
};

export default FormularioClase;
