import { useForm } from "react-hook-form";
import { leerErroresDeCampos, obtenerMensajeError } from "../../../helpers/api";
import { crearUsuario, editarUsuario } from "../../../helpers/queriesUsuarios";
import type { Usuario, UsuarioFormData } from "../../../interfaces/usuarios";
import { alertaError, alertaExito } from "../../../utils/alertas";
import { claseCampo } from "../../../utils/estilos";
import { aFechaISOArgentina } from "../../../utils/formateador";
import { OPCIONES_PLAN } from "../../../utils/planes";
import { reglasEmail, reglasNombre, reglasPassword, reglasTelefono } from "../../../utils/validaciones";
import { Campo, InputPassword } from "../../shared/Campos";

interface FormularioUsuarioProps {
  usuario?: Usuario;
  // true si se edita el admin que tiene la sesión iniciada
  esUsuarioActual: boolean;
  // Recibe el usuario guardado, tal como lo devuelve el backend
  alGuardar: (usuarioGuardado: Usuario) => void;
  alCancelar: () => void;
}

const CAMPOS_FORMULARIO = ["nombre", "apellido", "email", "telefono", "plan", "rol", "planVigenteHasta", "password"] as const;

// Alta y edición de usuarios (POST y PUT /api/usuarios).
// La contraseña solo se pide al crear: el PUT nunca la acepta (decisión del grupo).
const FormularioUsuario = ({ usuario, esUsuarioActual, alGuardar, alCancelar }: FormularioUsuarioProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UsuarioFormData>({
    defaultValues: {
      nombre: usuario?.nombre ?? "",
      apellido: usuario?.apellido ?? "",
      email: usuario?.email ?? "",
      telefono: usuario?.telefono ?? "",
      plan: usuario?.plan ?? "sin-plan",
      rol: usuario?.rol ?? "usuario",
      planVigenteHasta: usuario?.planVigenteHasta ? aFechaISOArgentina(usuario.planVigenteHasta) : "",
    },
  });

  const guardar = async (datos: UsuarioFormData) => {
    // Un select deshabilitado no se envía (react-hook-form lo deja undefined): se manda el rol actual
    const datosFinales = { ...datos, rol: esUsuarioActual && usuario ? usuario.rol : datos.rol };
    const respuesta = usuario ? await editarUsuario(usuario._id, datosFinales) : await crearUsuario(datosFinales);
    if (respuesta?.ok) {
      const datosRespuesta: { usuario: Usuario } = await respuesta.json();
      alertaExito(usuario ? "Usuario actualizado" : "Usuario creado");
      alGuardar(datosRespuesta.usuario);
      return;
    }
    // Los errores de validación del backend se muestran debajo de cada campo
    const erroresCampos = await leerErroresDeCampos(respuesta);
    erroresCampos.forEach(({ path, msg }) => {
      const campo = CAMPOS_FORMULARIO.find((nombre) => nombre === path);
      if (campo) setError(campo, { message: msg });
    });
    alertaError("No se pudo guardar el usuario", await obtenerMensajeError(respuesta, "Revisá los datos"));
  };

  return (
    <form onSubmit={handleSubmit(guardar)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="nombre" etiqueta="Nombre" obligatorio error={errors.nombre}>
          <input id="nombre" autoComplete="off" className={claseCampo(errors.nombre)} {...register("nombre", reglasNombre("nombre"))} />
        </Campo>
        <Campo id="apellido" etiqueta="Apellido" obligatorio error={errors.apellido}>
          <input id="apellido" autoComplete="off" className={claseCampo(errors.apellido)} {...register("apellido", reglasNombre("apellido"))} />
        </Campo>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="email" etiqueta="Email" obligatorio error={errors.email}>
          <input id="email" type="email" autoComplete="off" className={claseCampo(errors.email)} {...register("email", reglasEmail)} />
        </Campo>
        <Campo id="telefono" etiqueta="Teléfono" obligatorio error={errors.telefono}>
          <input id="telefono" type="tel" autoComplete="off" className={claseCampo(errors.telefono)} {...register("telefono", reglasTelefono)} />
        </Campo>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="plan" etiqueta="Plan" obligatorio error={errors.plan}>
          <select id="plan" className={claseCampo(errors.plan)} {...register("plan", { required: "El plan es obligatorio" })}>
            {OPCIONES_PLAN.map(([valor, nombre]) => (
              <option key={valor} value={valor}>
                {nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo id="planVigenteHasta" etiqueta="Plan pagado hasta" error={errors.planVigenteHasta} ayuda="Vacío: el plan no está pagado.">
          <input id="planVigenteHasta" type="date" className={claseCampo(errors.planVigenteHasta)} {...register("planVigenteHasta")} />
        </Campo>
      </div>
      <Campo id="rol" etiqueta="Rol" obligatorio error={errors.rol} ayuda={esUsuarioActual ? "No podés cambiar tu propio rol." : undefined}>
        {/* El backend rechaza (403) que un admin cambie su propio rol: el select queda bloqueado */}
        <select id="rol" disabled={esUsuarioActual} className={`${claseCampo(errors.rol)} disabled:opacity-60`} {...register("rol")}>
          <option value="usuario">Usuario</option>
          <option value="admin">Administrador</option>
        </select>
      </Campo>
      {!usuario && (
        <Campo id="password" etiqueta="Contraseña inicial" obligatorio error={errors.password} ayuda="Entre 8 y 64 caracteres, con al menos una letra y un número.">
          <InputPassword id="password" autoComplete="new-password" error={errors.password} registro={register("password", reglasPassword)} />
        </Campo>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={alCancelar} className="btn-secundario">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primario">
          {isSubmitting ? "Guardando..." : usuario ? "Guardar cambios" : "Crear usuario"}
        </button>
      </div>
    </form>
  );
};

export default FormularioUsuario;
