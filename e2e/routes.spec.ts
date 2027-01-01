import { expect, test } from "@playwright/test";
import { profiles } from "../src/site";

// Rutas publicadas que otros sitios enlazan. Son un contrato: GitHub Pages no permite
// redirecciones, así que quitar o renombrar una exige antes una Redirect Rule en
// Cloudflare (ver README). Esta lista solo se cambia a propósito.
const stableRoutes = [
  "/",
  "/software-development/",
  "/entrepreneurship-finance/",
  "/git/",
  "/docker/",
  "/blockchain-cryptocurrencies/",
  "/links/",
  "/privacy/",
];

for (const route of stableRoutes) {
  test(`la ruta ${route} existe y tiene título`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

// Regresión: el og:url venía del layout y todas las páginas se compartían con la URL de la portada
for (const route of stableRoutes) {
  test(`la ruta ${route} se declara canónica a sí misma`, async ({ page }) => {
    await page.goto(route);
    const url = `https://carlosalbertoxw.com${route}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
  });
}

// Regresión: la portada heredaba el título y la descripción genéricos del layout
test("cada ruta tiene un título y una descripción propios", async ({ page }) => {
  const layoutDescription = "Portafolio personal y profesional de Carlos Alberto";
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of stableRoutes) {
    await page.goto(route);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description, route).toBeTruthy();
    expect(description, route).not.toBe(layoutDescription);
    titles.add(await page.title());
    descriptions.add(description!);
  }
  expect(titles.size).toBe(stableRoutes.length);
  expect(descriptions.size).toBe(stableRoutes.length);
});

test("la portada declara al autor y sus perfiles con JSON-LD", async ({ page }) => {
  await page.goto("/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks).toHaveLength(1);
  const graph: { "@type": string; sameAs?: string[] }[] = JSON.parse(blocks[0])["@graph"];
  expect(graph.map((node) => node["@type"]).sort()).toEqual(["Person", "WebSite"]);
  const person = graph.find((node) => node["@type"] === "Person");
  expect(person?.sameAs).toEqual(profiles.map((profile) => profile.url));
});

// Regresión: el año se fijaba en el build y seguía en el anterior hasta el siguiente despliegue
test("el pie muestra el año del navegador, no el del build", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2040-06-15T12:00:00"));
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toContainText("© 2040 Carlos Alberto");
});

// Regresión: la imagen se exportaba sin extensión y GitHub Pages la servía como
// application/octet-stream; con .png la sirve como image/png
test("la imagen Open Graph es un PNG con extensión", async ({ page, request }) => {
  await page.goto("/");
  const src = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(src).toBe("https://carlosalbertoxw.com/og.png");
  const response = await request.get("/og.png");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

test("el sitemap lista exactamente las rutas estables", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const urls = [...(await response.text()).matchAll(/<loc>https:\/\/carlosalbertoxw\.com([^<]*)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(urls.sort()).toEqual([...stableRoutes].sort());
});

test("robots.txt permite el rastreo y apunta al sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("Allow: /");
  expect(body).toContain("Sitemap: https://carlosalbertoxw.com/sitemap.xml");
  expect(body).toContain("Sitemap: https://carlosalbertoxw.com/cotejo-file-comparison/sitemap-index.xml");
  expect(body).toContain("Sitemap: https://carlosalbertoxw.com/ollin-finanzas/sitemap.xml");
  expect(body).toContain("Sitemap: https://carlosalbertoxw.com/ollin-actividades/sitemap.xml");
});
