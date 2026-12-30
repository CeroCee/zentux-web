import { pageMetadata } from "@/lib/paginas";
import { cloudText } from "@/lib/cloud-text";

export const metadata = pageMetadata("pt", "/cloud", "Zentux Cloud", cloudText.pt.lead);
export { CloudPage as default } from "@/components/site/CloudPage";
