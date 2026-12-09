// Datos estáticos del gimnasio y de las páginas informativas.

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

// Ubicación del gimnasio para consultar el clima (Open-Meteo)
export const UBICACION_CLIMA = {
  ciudad: "San Miguel de Tucumán",
  latitud: -26.8083,
  longitud: -65.2176,
};

export const VERSION_SISTEMA = "1.0.0";

// Profesores del gimnasio (página principal). Son datos de ejemplo del proyecto.
export const PROFESORES = [
  { nombre: "Martina Ríos", especialidad: "Musculación" },
  { nombre: "Diego Paz", especialidad: "Funcional y HIIT" },
  { nombre: "Carla Medina", especialidad: "Yoga" },
  { nombre: "Lucas Herrera", especialidad: "Spinning y boxeo" },
];

// Comentarios de clientes (página principal). Son ilustrativos: no son de clientes reales,
// y la página lo aclara. Se reemplazan cuando el gimnasio tenga testimonios autorizados.
export const TESTIMONIOS = [
  { nombre: "Julieta Castro", plan: "Plan Full", texto: "Combino la sala con las clases de funcional y en dos meses noté el cambio. Los profes siempre están atentos." },
  { nombre: "Nicolás Herrera", plan: "Solo clases", texto: "Las clases de spinning son lo mejor de la semana. Reservo desde el celular y no tengo que esperar en recepción." },
  { nombre: "Sofía Díaz", plan: "Solo musculación", texto: "Me armaron una rutina a medida y la van ajustando cada mes. El ambiente es muy bueno para entrenar." },
];

// Marcas con las que trabaja el gimnasio (publicidad de la página principal, requisito de la consigna).
// Son marcas ficticias, creadas para este proyecto académico.
export const MARCAS = ["IRONLAB", "PULSO", "TITAN GRIP", "NÚCLEO", "ANDES FIT", "VOLTA"];

// Opiniones sobre el uso de la web (página Nosotros). Son ilustrativas y la página lo aclara.
// Para usar testimonios reales, cargar el nombre, el comentario y la foto (con autorización)
// de cada persona en "foto"; sin foto se muestran sus iniciales en el círculo.
export const OPINIONES_WEB: { nombre: string; estrellas: number; texto: string; foto?: string }[] = [
  { nombre: "Valentina Ruiz", estrellas: 5, texto: "Me registré, verifiqué el correo y reservé mi primera clase en menos de cinco minutos." },
  { nombre: "Tomás Medina", estrellas: 5, texto: "La tienda es clarísima: busqué la proteína, pagué con Mercado Pago y la retiré en recepción." },
  { nombre: "Camila Sosa", estrellas: 4, texto: "Desde el celular se ve muy bien. Me encanta ver los cupos de cada clase antes de reservar." },
];

// Equipo que desarrolló el sitio (página Nosotros). ⏳ Agregar los enlaces de GitHub y LinkedIn.
export const EQUIPO = [
  { nombre: "Stefan Dios", rol: "Desarrollo Full Stack · Scrum Master", foto: fotoStefan },
  { nombre: "Samuel Gallardo", rol: "Desarrollo Full Stack", foto: fotoSamuel },
  { nombre: "Agustín Beltrán", rol: "Desarrollo Full Stack", foto: fotoAgustin },
  { nombre: "Naza Villafañez", rol: "Desarrollo Full Stack", foto: fotoNaza },
  { nombre: "Flor Molina", rol: "Desarrollo Full Stack", foto: fotoFlor },
];
