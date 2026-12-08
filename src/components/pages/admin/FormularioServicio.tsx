import { useForm, type Path } from "react-hook-form";
import { leerErroresDeCampos, obtenerMensajeError } from "../../../helpers/api";
import { crearServicio, editarServicio } from "../../../helpers/queriesServicios";
import type { Servicio, ServicioFormData } from "../../../interfaces/servicios";
import { alertaError, alertaExito } from "../../../utils/alertas";
import { claseCampo } from "../../../utils/estilos";
import { validarImagen } from "../../../utils/imagenes";
import { Campo } from "../../shared/Campos";
import Interruptor from "../../shared/Interruptor";
import SelectorImagen from "../../shared/SelectorImagen";

interface FormularioServicioProps {
  // Sin servicio: crear. Con servicio: editar.
  servicio?: Servicio;
  alGuardar: () => void;
  alCancelar: () => void;
}

// ✅ Integración real con POST y PUT /api/servicios (multipart/form-data, con la imagen en Cloudinary).
// Mismas reglas que validarServicio.js y multer.js.
const FormularioServicio = ({ servicio, alGuardar, alCancelar }: FormularioServicioProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ServicioFormData>({
    defaultValues: {
      nombre: servicio?.nombre ?? "",
      descripcion: servicio?.descripcion ?? "",
      visibleEnHome: servicio?.visibleEnHome ?? true,
    },
  });

  const guardar = async (datos: ServicioFormData) => {
    const respuesta = servicio ? await editarServicio(servicio._id, datos) : await crearServicio(datos);
    if (respuesta?.ok) {
      alertaExito(servicio ? "Servicio actualizado" : "Servicio creado");
      alGuardar();
      return;
    }
    const erroresBackend = await leerErroresDeCampos(respuesta);
    erroresBackend.forEach(({ path, msg }) => setError(path as Path<ServicioFormData>, { message: msg }));
    alertaError("No se pudo guardar el servicio", await obtenerMensajeError(respuesta, "Revisá los datos"));
  };

  return (
    <form onSubmit={handleSubmit(guardar)} className="space-y-4" noValidate>
      <Campo id="nombre" etiqueta="Nombre" obligatorio error={errors.nombre}>
        <input
          id="nombre"
          className={claseCampo(errors.nombre)}
          placeholder="Ej.: Funcional"
          {...register("nombre", {
            required: "El nombre del servicio es obligatorio",
            setValueAs: (valor: string) => valor.trim(),
            minLength: { value: 3, message: "El nombre debe tener entre 3 y 60 caracteres" },
            maxLength: { value: 60, message: "El nombre debe tener entre 3 y 60 caracteres" },
          })}
        />
      </Campo>
      <Campo id="descripcion" etiqueta="Descripción" obligatorio error={errors.descripcion}>
        <textarea
          id="descripcion"
          rows={3}
          className={claseCampo(errors.descripcion)}
          {...register("descripcion", {
            required: "La descripción del servicio es obligatoria",
            setValueAs: (valor: string) => valor.trim(),
            minLength: { value: 10, message: "La descripción debe tener entre 10 y 500 caracteres" },
            maxLength: { value: 500, message: "La descripción debe tener entre 10 y 500 caracteres" },
          })}
        />
      </Campo>
      <SelectorImagen registro={register("imagen", { validate: validarImagen })} error={errors.imagen} imagenActual={servicio?.imagen} />
      <Interruptor etiqueta="Visible en la Home" {...register("visibleEnHome")} />
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={alCancelar} className="btn-secundario">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primario">
          {isSubmitting ? "Guardando..." : servicio ? "Guardar cambios" : "Crear servicio"}
        </button>
      </div>
    </form>
  );
};

export default FormularioServicio;
