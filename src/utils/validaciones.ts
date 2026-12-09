// Reglas de validación que copian las del backend (src/middleware/validarAuth.js),
// para mostrar los errores antes de enviar el formulario.
// El backend vuelve a validar todo: estas reglas son solo para la experiencia de uso.

// Letras (incluidas las acentuadas y la ñ) y espacios
export const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/;

// De 8 a 64 caracteres, con al menos una letra y un número
export const REGEX_PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

// Formato general de email (el backend usa isEmail de express-validator)
export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Números y espacios
export const REGEX_TELEFONO = /^[\d ]+$/;

// El teléfono debe tener entre 8 y 15 dígitos, sin contar los espacios
export const validarDigitosTelefono = (valor: string) => {
  const cantidadDigitos = valor.replaceAll(" ", "").length;
  return (cantidadDigitos >= 8 && cantidadDigitos <= 15) || "El teléfono debe tener entre 8 y 15 dígitos";
};

// URL de imagen: el backend exige https y protocolo explícito
export const REGEX_URL_HTTPS = /^https:\/\/[^\s/$.?#].[^\s]*$/i;

// Reglas de react-hook-form que se repiten en varios formularios
export const reglasNombre = (campo: "nombre" | "apellido") => ({
  required: `El ${campo} es obligatorio`,
  minLength: { value: 2, message: `El ${campo} debe tener al menos 2 caracteres` },
  maxLength: { value: 50, message: `El ${campo} no puede superar los 50 caracteres` },
  pattern: { value: REGEX_NOMBRE, message: `El ${campo} solo puede contener letras y espacios` },
  setValueAs: (valor: string) => valor.trim(),
});

export const reglasEmail = {
  required: "El email es obligatorio",
  maxLength: { value: 100, message: "El email no puede superar los 100 caracteres" },
  pattern: { value: REGEX_EMAIL, message: "Ingresá un email válido, por ejemplo nombre@mail.com" },
  setValueAs: (valor: string) => valor.trim().toLowerCase(),
};

export const reglasTelefono = {
  required: "El teléfono es obligatorio",
  pattern: { value: REGEX_TELEFONO, message: "El teléfono solo puede contener números y espacios" },
  validate: validarDigitosTelefono,
  setValueAs: (valor: string) => valor.trim(),
};

export const reglasPassword = {
  required: "La contraseña es obligatoria",
  pattern: {
    value: REGEX_PASSWORD,
    message: "Debe tener entre 8 y 64 caracteres, con al menos una letra y un número",
  },
};
