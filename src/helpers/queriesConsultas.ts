import type { ConsultaPlanFormData } from "../interfaces/consultaPlan";
import type { ContactoFormData } from "../interfaces/contacto";
import { URL_API } from "./api";

// Formularios públicos: no necesitan sesión. Los dos responden 201 { mensaje } (también si
// falló el correo de confirmación: el mensaje queda guardado igual) o 400 de validación.
const opcionesPOST = (datos: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(datos),
});

// POST /api/contacto { nombreCompleto, email, telefono?, asunto, mensaje }
export const enviarContacto = async (datos: ContactoFormData) => {
  try {
    return await fetch(`${URL_API}/contacto`, opcionesPOST(datos));
  } catch (error) {
    console.error(error);
  }
};

// POST /api/consultas-planes { nombreCompleto, email, telefono, plan, mensaje? }
export const enviarConsultaPlan = async (datos: ConsultaPlanFormData) => {
  try {
    return await fetch(`${URL_API}/consultas-planes`, opcionesPOST(datos));
  } catch (error) {
    console.error(error);
  }
};
