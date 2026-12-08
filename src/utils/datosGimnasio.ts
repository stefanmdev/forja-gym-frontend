// Datos estáticos del gimnasio y de las páginas informativas.
// Los valores entre corchetes son de relleno, como en los mockups: el grupo los completa.

import fotoAgustin from "../assets/equipo/agustin-beltran.jpg";
import fotoNaza from "../assets/equipo/naza-villafanez.jpg";
import fotoSamuel from "../assets/equipo/samuel-gallardo.jpg";
import fotoStefan from "../assets/equipo/stefan-dios.jpg";
import fotoFlor from "../assets/equipo/flor-molina.jpg";

export const DATOS_CONTACTO = {
  direccion: "Av. Forja 1234, San Miguel de Tucumán",
  telefono: "+54 9 381 000-0000",
  email: "contacto@forjagym.example",
  horarios: [
    { dias: "Lunes a viernes", horario: "07:00 a 22:00" },
    { dias: "Sábados", horario: "08:00 a 13:00" },
  ],
  // ⏳ Reemplazar por los enlaces reales. Mientras tanto llevan a la página 404,
  // como pide la consigna para los enlaces sin funcionalidad.
  redes: {
    instagram: "/instagram",
    facebook: "/facebook",
    whatsapp: "/whatsapp",
  },
};

// Ubicación para el clima (Open-Meteo). ⏳ Ajustar a la ciudad real del gimnasio.
export const UBICACION_CLIMA = {
  ciudad: "San Miguel de Tucumán",
  latitud: -26.8083,
  longitud: -65.2176,
};

export const VERSION_SISTEMA = "1.0.0";

export const PROFESORES = [
  { nombre: "Nombre Apellido", especialidad: "Musculación" },
  { nombre: "Nombre Apellido", especialidad: "Funcional y HIIT" },
  { nombre: "Nombre Apellido", especialidad: "Yoga" },
  { nombre: "Nombre Apellido", especialidad: "Spinning y boxeo" },
];

export const TESTIMONIOS = [
  { texto: "[Comentario real de un cliente sobre su experiencia en el gimnasio.]", plan: "Plan Full" },
  { texto: "[Comentario real de un cliente sobre las clases grupales.]", plan: "Solo clases" },
  { texto: "[Comentario real de un cliente sobre los profes.]", plan: "Solo musculación" },
];

export const MARCAS = ["Logo marca", "Logo marca", "Logo marca", "Logo marca", "Logo marca", "Logo marca"];

// Equipo que desarrolló el sitio (página Nosotros). ⏳ Agregar los enlaces de GitHub y LinkedIn.
export const EQUIPO = [
  { nombre: "Stefan Dios", rol: "Desarrollo Full Stack · Scrum Master", foto: fotoStefan },
  { nombre: "Samuel Gallardo", rol: "Desarrollo Full Stack", foto: fotoSamuel },
  { nombre: "Agustín Beltrán", rol: "Desarrollo Full Stack", foto: fotoAgustin },
  { nombre: "Naza Villafañez", rol: "Desarrollo Full Stack", foto: fotoNaza },
  { nombre: "Flor Molina", rol: "Desarrollo Full Stack", foto: fotoFlor },
];
