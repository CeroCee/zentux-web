import "@fontsource-variable/inter/opsz.css";
import "@/app/globals.css";
import { RootDocument, rootMetadata } from "@/lib/paginas";

export const metadata = rootMetadata("en");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
