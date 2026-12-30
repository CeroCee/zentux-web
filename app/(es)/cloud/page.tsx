import { pageMetadata } from "@/lib/paginas";
import { cloudText } from "@/lib/cloud-text";

export const metadata = pageMetadata("es", "/cloud", "Zentux Cloud", cloudText.es.lead);
export { CloudPage as default } from "@/components/site/CloudPage";
