import { useEffect, useState } from "react";
import { LuCloud, LuCloudLightning, LuCloudRain, LuCloudSnow, LuCloudSun, LuMoon, LuSun } from "react-icons/lu";
import { describirClima, obtenerClimaActual, type RespuestaClima } from "../../helpers/queriesClima";
import { UBICACION_CLIMA } from "../../utils/datosGimnasio";

interface DatosClima {
  temperatura: number;
  codigo: number;
  esDeDia: boolean;
}

// Ícono según el código del clima (mismos grupos que describirClima)
const IconoClima = ({ codigo, esDeDia }: { codigo: number; esDeDia: boolean }) => {
  const clases = "size-5 text-lima";
  if (codigo === 0) return esDeDia ? <LuSun className={clases} aria-hidden="true" /> : <LuMoon className={clases} aria-hidden="true" />;
  if (codigo <= 2) return <LuCloudSun className={clases} aria-hidden="true" />;
  if (codigo <= 48) return <LuCloud className={clases} aria-hidden="true" />;
  if (codigo <= 67 || (codigo >= 80 && codigo <= 82)) return <LuCloudRain className={clases} aria-hidden="true" />;
  if (codigo <= 77) return <LuCloudSnow className={clases} aria-hidden="true" />;
  return <LuCloudLightning className={clases} aria-hidden="true" />;
};

// Clima actual de la ciudad del gimnasio (requisito de la consigna).
// Si la API externa falla, se muestra un aviso y el resto de la página sigue funcionando.
const Clima = () => {
  const [clima, setClima] = useState<DatosClima | null>(null);
  const [conError, setConError] = useState(false);

  useEffect(() => {
    let vigente = true;
    const cargarClima = async () => {
      try {
        const respuesta = await obtenerClimaActual();
        if (!respuesta?.ok) throw new Error("No se pudo consultar el clima");
        const datos: RespuestaClima = await respuesta.json();
        if (!vigente) return;
        setClima({
          temperatura: Math.round(datos.current.temperature_2m),
          codigo: datos.current.weather_code,
          esDeDia: datos.current.is_day === 1,
        });
      } catch (error) {
        console.error(error);
        if (vigente) setConError(true);
      }
    };
    cargarClima();
    // Si el componente se desmonta antes de la respuesta, no se actualiza el estado
    return () => {
      vigente = false;
    };
  }, []);

  return (
    <div aria-live="polite" className="flex items-center gap-3 rounded-xl border border-borde bg-superficie/95 p-4 shadow-xl backdrop-blur">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-lima/10">
        {clima ? <IconoClima codigo={clima.codigo} esDeDia={clima.esDeDia} /> : <LuCloud className="size-5 text-lima" aria-hidden="true" />}
      </div>
      <div>
        <p className="text-[11px] tracking-wider text-texto-suave uppercase">Clima ahora · {UBICACION_CLIMA.ciudad}</p>
        {clima ? (
          <p className="flex items-baseline gap-2">
            <span className="font-titulo text-3xl font-bold text-white">{clima.temperatura} °C</span>
            <span className="text-sm text-zinc-300">{describirClima(clima.codigo)}</span>
          </p>
        ) : (
          <p className="text-sm text-zinc-300">{conError ? "No pudimos cargar el clima." : "Consultando el clima..."}</p>
        )}
      </div>
    </div>
  );
};

export default Clima;
