import { GB, cloudPlans, type Interval } from "@/lib/cloud";
import type { Deposito } from "./musica";

export type CloudRecord = {
  checkout?: string;
  subscription?: string;
  customer?: string;
  plan?: string;
  interval?: Interval;
  until?: number;
  canceling?: boolean;
  active?: boolean;
};

// Fuera de la carpeta que borra la acción «Borrar mi nube».
export const billingKey = (root: string) => "cloud-billing/" + root;

export async function readRecord(bucket: Deposito, root: string) {
  const entry = await bucket.get(billingKey(root));
  const record: CloudRecord = entry ? JSON.parse(await entry.text()) : {};
  return { record, etag: entry?.etag };
}

export function capacity(record: CloudRecord) {
  const paid = record.active && (record.until ?? 0) * 1000 > Date.now();
  const plan = paid && cloudPlans.find(p => p.id === record.plan);
  return plan ? plan.gb * GB : GB;
}

// Registrar antes de contar. Dos PC que suben a la vez ven las reservas del otro.
// Los errores de red dejan de ocupar cuota al caducar la reserva.
export async function reserve(bucket: Deposito, root: string, bytes: number) {
  const prefix = "cloud-reservations/" + root + "/";
  const key = prefix + [Date.now() + 900000, bytes, crypto.randomUUID()].join("-");
  await bucket.put(key, "");
  const release = () => bucket.delete(key);
  try {
    const page = await bucket.list({ prefix, limit: 1000 });
    let reserved = 0;
    const stale: string[] = [];
    for (const item of page.objects) {
      const [expires, size] = item.key.slice(prefix.length).split("-");
      if (Number(expires) > Date.now()) reserved += Number(size);
      else stale.push(item.key);
    }
    if (stale.length) await bucket.delete(stale);
    if (page.truncated) throw new Error("cloud_busy");
    return { reserved, release };
  } catch (error) {
    await release();
    throw error;
  }
}
