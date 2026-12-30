import { pageMetadata } from "@/lib/paginas";
import { cloudText } from "@/lib/cloud-text";

export const metadata = pageMetadata("en", "/cloud", "Zentux Cloud", cloudText.en.lead);
export { CloudPage as default } from "@/components/site/CloudPage";
