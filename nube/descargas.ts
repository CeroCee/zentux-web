type Archivo = { size: number; httpEtag: string };
type Tramo = { offset: number; length: number };
export interface DescargasEnv {
  DESCARGAS: {
    head(key: string): Promise<Archivo | null>;
    get(key: string, options?: { range: Tramo }): Promise<(Archivo & { body: ReadableStream<Uint8Array> }) | null>;
  };
}

const rutas = new Map([
  ["/d/v7", "Zentux.v7.1.3.1.exe"],
  ["/d/v7/1.3.1/Zentux.v7.exe", "Zentux.v7.1.3.1.exe"],
  ["/d/v7/1.3.0/Zentux.v7.exe", "Zentux.v7.1.3.0.exe"],
  ["/d/v7/1.2.0/Zentux.v7.exe", "Zentux.v7.exe"],
  ["/d/optimizer", "Zentux.Optimizer.exe"],
  ["/d/optimizer/1.0.81/Zentux.Optimizer.exe", "Zentux.Optimizer.exe"],
  ["/d/v6", "Zentux.v6.exe"],
  ["/d/cursor", "Cursorv3Setup.exe"],
]);

export async function descargar(request: Request, pathname: string, env: DescargasEnv) {
  const nombre = rutas.get(pathname);
  if (!nombre) return new Response(null, { status: 404 });
  if (!["GET", "HEAD"].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  const archivo = await env.DESCARGAS.head(nombre);
  if (!archivo) return new Response(null, { status: 404 });
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Content-Disposition": `attachment; filename="${pathname === "/d/v7" ? "Zentux.exe" : pathname.startsWith("/d/v7/") ? "Zentux.v7.exe" : nombre}"`,
    "Content-Length": String(archivo.size),
    "Accept-Ranges": "bytes",
    ETag: archivo.httpEtag,
  });
  if (request.method === "HEAD") return new Response(null, { headers });
  const rango = request.headers.get("Range");
  const condicion = request.headers.get("If-Range");
  let tramo: Tramo | undefined;
  if (rango && (!condicion || condicion === archivo.httpEtag)) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rango);
    if (match && (match[1] || match[2])) {
      const inicio = match[1] ? Number(match[1]) : Math.max(0, archivo.size - Number(match[2]));
      const fin = match[1] && match[2] ? Math.min(Number(match[2]), archivo.size - 1) : archivo.size - 1;
      if (inicio > fin) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${archivo.size}` } });
      tramo = { offset: inicio, length: fin - inicio + 1 };
      headers.set("Content-Range", `bytes ${inicio}-${fin}/${archivo.size}`);
      headers.set("Content-Length", String(tramo.length));
    }
  }
  const objeto = await env.DESCARGAS.get(nombre, tramo ? { range: tramo } : undefined);
  if (!objeto) return new Response(null, { status: 404 });
  return new Response(objeto.body, { status: tramo ? 206 : 200, headers });
}
