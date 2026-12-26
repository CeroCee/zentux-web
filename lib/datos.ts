import type { NextRequest } from "next/server";
import type { Dato } from "@/lib/hablar";
import type { Lang } from "@/lib/idiomas";

/** El tiempo sale de MET Norway (CC BY 4.0) y el cambio de moneda de Frankfurter. Las dos piden guardar un rato lo que dan. */
const headers = { "user-agent": "zentux.gg/1.0 https://zentux.gg" };
const cached = { headers, cf: { cacheTtl: 900, cacheEverything: true } } as RequestInit;

type Lugar = { nombre: string; lat: number; lon: number };

async function lugar(ciudad: string, lang: Lang, request: NextRequest): Promise<Lugar | null> {
  if (!ciudad) {
    // Cloudflare ya dice más o menos desde dónde llega la petición: no hace falta preguntar ni guardar nada.
    const cf = (request as unknown as { cf?: { latitude?: string; longitude?: string; city?: string } }).cf;
    const lat = Number(request.headers.get("cf-iplatitude") ?? cf?.latitude);
    const lon = Number(request.headers.get("cf-iplongitude") ?? cf?.longitude);
    return lat || lon ? { nombre: decodeURIComponent(request.headers.get("cf-ipcity") ?? cf?.city ?? ""), lat, lon } : null;
  }
  const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=${lang}&q=${encodeURIComponent(ciudad)}`, cached);
  const [first] = response.ok ? ((await response.json()) as { lat: string; lon: string; name: string }[]) : [];
  return first ? { nombre: first.name || ciudad, lat: Number(first.lat), lon: Number(first.lon) } : null;
}

async function tiempo(ciudad: string, lang: Lang, request: NextRequest) {
  const place = await lugar(ciudad, lang, request);
  if (!place) return ciudad ? `Weather: no place called "${ciudad}" was found.` : "Weather: the place is unknown. Ask the person which city.";
  const response = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${place.lat.toFixed(2)}&lon=${place.lon.toFixed(2)}`, cached);
  if (!response.ok) return "Weather: the service isn't answering now.";
  type Punto = { time: string; data: { instant: { details: { air_temperature: number; wind_speed: number } }; next_1_hours?: { summary: { symbol_code: string }; details?: { precipitation_amount?: number } } } };
  const points = ((await response.json()) as { properties: { timeseries: Punto[] } }).properties.timeseries;
  const day = points.slice(0, 14);
  const both = (celsius: number) => `${Math.round(celsius)}°C (${Math.round((celsius * 9) / 5 + 32)}°F)`;
  const temperatures = day.map((point) => point.data.instant.details.air_temperature);
  const rain = day.reduce((sum, point) => sum + (point.data.next_1_hours?.details?.precipitation_amount ?? 0), 0);
  return `Weather in ${place.nombre || "their area"} now: ${both(temperatures[0])}, ${day[0].data.next_1_hours?.summary.symbol_code.replaceAll("_", " ") ?? "unknown sky"}, wind ${Math.round(day[0].data.instant.details.wind_speed * 3.6)} km/h. Next 14 hours: from ${both(Math.min(...temperatures))} to ${both(Math.max(...temperatures))}, rain ${rain.toFixed(1)} mm. In the United States give °F, elsewhere °C.`;
}

async function dinero(cantidad: number, de: string, a: string) {
  const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${de}&symbols=${a}`, cached);
  const rate = response.ok ? ((await response.json()) as { rates?: Record<string, number>; date?: string }) : null;
  const value = rate?.rates?.[a];
  return value ? `Exchange: ${cantidad} ${de} = ${(cantidad * value).toFixed(2)} ${a} (rate of ${rate?.date}).` : `Exchange: there is no rate for ${de} to ${a}.`;
}

export async function buscarDato(dato: Dato, lang: Lang, request: NextRequest): Promise<string> {
  try {
    return dato.tipo === "tiempo" ? await tiempo(dato.ciudad, lang, request) : await dinero(dato.cantidad, dato.de, dato.a);
  } catch {
    return "The service with that data isn't answering now.";
  }
}
