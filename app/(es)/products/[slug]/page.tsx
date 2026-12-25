import { ProductPage, productMetadata, productParams, type ProductProps } from "@/lib/paginas";

export const dynamicParams = false;
export const generateStaticParams = productParams;
export const generateMetadata = (props: ProductProps) => productMetadata("es", props);

export default function Page({ params }: ProductProps) {
  return <ProductPage lang="es" params={params} />;
}
