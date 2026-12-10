import type { MetadataRoute } from "next";
import { siteUrl } from "@/site";

// Se genera en el build como out/robots.txt
export const dynamic = "force-static";

// Política de bots: se permite todo, incluidos los buscadores, los agentes de
// búsqueda con IA y los crawlers que recogen contenido para entrenar modelos. Es
// coherente con la licencia CC BY 4.0 del contenido. La política vive solo aquí:
// Cloudflare no reescribe robots.txt ni bloquea bots de IA (ver docs/cloudflare.md),
// y check-headers.sh comprueba cada semana que el robots.txt publicado sea este.

// Los repositorios de proyecto que GitHub Pages sirve bajo el dominio
// (carlosalbertoxw.com/<repo>/) generan su propio sitemap, pero los bots solo leen
// el robots.txt de la raíz, que es este. Sin la línea de cada proyecto, sus páginas
// solo se encuentran siguiendo enlaces.
const projectSitemaps = [
  "/cotejo-file-comparison/sitemap-index.xml",
  "/ollin-finanzas/sitemap.xml",
  "/ollin-actividades/sitemap.xml",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: [`${siteUrl}/sitemap.xml`, ...projectSitemaps.map((path) => `${siteUrl}${path}`)],
  };
}
