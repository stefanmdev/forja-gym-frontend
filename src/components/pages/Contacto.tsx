import { LuClock, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { DATOS_CONTACTO } from "../../utils/datosGimnasio";
import FormularioContacto from "../services/FormularioContacto";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import { RedesSociales } from "../shared/Footer";
// Mapa simulado en SVG, guardado en el proyecto: no usa APIs de mapas ni servicios externos
import mapaUbicacion from "../../assets/contacto/mapa-ubicacion.svg";

// Página de contacto: formulario, datos del gimnasio, redes y mapa
const Contacto = () => {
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
        <FormularioContacto />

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
