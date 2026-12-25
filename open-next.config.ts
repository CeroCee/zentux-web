import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Las páginas no cambian entre publicaciones: se sirven desde los archivos ya generados.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
