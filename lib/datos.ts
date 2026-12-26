import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Dato } from "@/lib/hablar";
import type { Lang } from "@/lib/idiomas";

/**
 * El tiempo: MET Norway (CC BY 4.0). Las ciudades: Nominatim, © OpenStreetMap (como mucho una petición por segundo entre todos,
 * por eso cada ciudad se guarda un mes y nunca se piden solas). El cambio: Frankfurter. La app muestra estos créditos.
 * MET pide respetar su propia caducidad: sin cacheTtl, Cloudflare guarda justo lo que ellos dicen.
 */
const agent = "zentux.gg/1.0 https://zentux.gg";
const guardado = (segundos?: number) => ({ headers: { "user-agent": agent }, signal: AbortSignal.timeout(6000), cf: { cacheEverything: true, ...(segundos ? { cacheTtlByStatus: { "200-299": segundos, "400-599": 0 } } : {}) } }) as RequestInit;

type Lugar = { nombre: string; lat: number; lon: number };

async function lugar(ciudad: string, lang: Lang): Promise<Lugar | null> {
  if (!ciudad) {
    // Cloudflare ya dice más o menos desde dónde llega la petición: no hace falta preguntar ni guardar nada.
    const cf = getCloudflareContext().cf as { latitude?: string; longitude?: string; city?: string } | undefined;
    return cf?.latitude && cf.longitude ? { nombre: cf.city ?? "", lat: Number(cf.latitude), lon: Number(cf.longitude) } : null;
  }
  const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=${lang}&q=${encodeURIComponent(ciudad.toLowerCase())}`, guardado(2_592_000));
  const [first] = response.ok ? ((await response.json()) as { lat: string; lon: string; name: string; display_name?: string }[]) : [];
  return first ? { nombre: `${first.name || ciudad} (${first.display_name?.split(", ").at(-1) ?? ""})`, lat: Number(first.lat), lon: Number(first.lon) } : null;
}

async function tiempo(ciudad: string, lang: Lang) {
  const place = await lugar(ciudad, lang);
  if (!place) return ciudad ? `Weather: no place called "${ciudad}" was found.` : "Weather: the place is unknown. Ask the person which city.";
  const response = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${place.lat.toFixed(2)}&lon=${place.lon.toFixed(2)}`, guardado());
  if (!response.ok) return "Weather: the service isn't answering now.";
  type Punto = { time: string; data: { instant: { details: { air_temperature: number; wind_speed: number } }; next_1_hours?: { summary: { symbol_code: string }; details?: { precipitation_amount?: number } } } };
  const points = ((await response.json()) as { properties: { timeseries: Punto[] } }).properties.timeseries;
  const day = points.slice(0, 14);
  // Una sola unidad, la de su país: con las dos, la IA las mezclaba.
  const fahrenheit = (getCloudflareContext().cf as { country?: string } | undefined)?.country === "US";
  const both = (celsius: number) => (fahrenheit ? `${Math.round((celsius * 9) / 5 + 32)}°F` : `${Math.round(celsius)}°C`);
  const temperatures = day.map((point) => point.data.instant.details.air_temperature);
  const rain = day.reduce((sum, point) => sum + (point.data.next_1_hours?.details?.precipitation_amount ?? 0), 0);
  return `Weather in ${place.nombre || "their area"} now: ${both(temperatures[0])}, ${day[0].data.next_1_hours?.summary.symbol_code.replaceAll("_", " ") ?? "unknown sky"}, wind ${Math.round(day[0].data.instant.details.wind_speed * (fahrenheit ? 2.237 : 3.6))} ${fahrenheit ? "mph" : "km/h"}. Next 14 hours: from ${both(Math.min(...temperatures))} to ${both(Math.max(...temperatures))}, rain ${rain.toFixed(1)} mm. ${fahrenheit ? "These are Fahrenheit: say so." : "Keep the unit."}`;
}

async function dinero(cantidad: number, de: string, a: string) {
  const response = await fetch(`https://api.frankfurter.dev/v2/rate/${de.toLowerCase()}/${a.toLowerCase()}`, guardado(3600));
  const rate = response.ok ? ((await response.json()) as { rate?: number; date?: string }) : null;
  const value = rate?.rate;
  return value ? `Exchange: ${cantidad} ${de} = ${(cantidad * value).toFixed(2)} ${a} (rate of ${rate?.date}).` : `Exchange: there is no rate for ${de} to ${a}.`;
}

export async function buscarDato(dato: Dato, lang: Lang): Promise<string> {
  try {
    return dato.tipo === "tiempo" ? await tiempo(dato.ciudad, lang) : await dinero(dato.cantidad, dato.de, dato.a);
  } catch {
    return "The service with that data isn't answering now.";
  }
}
