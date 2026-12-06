// Datos del sitio que se repiten en varias páginas y archivos generados
// (metadata, sitemap, robots, imagen Open Graph, enlaces y datos estructurados):
// se cambian solo aquí.

export const siteUrl = "https://carlosalbertoxw.com";

export const tagline = "Conjunto de recursos digitales para exponer y recordar lo que he aprendido.";

// Rol profesional: lo muestran el título de la portada, la página de enlaces y los
// datos estructurados
export const jobTitle = "Software Engineer";

// Perfiles propios: alimentan la página /links/ (con rel="me") y el sameAs de los
// datos estructurados de la portada
export const profiles = [
  { name: "Blog Personal", url: "https://blog.carlosalbertoxw.com/" },
  { name: "GitHub", url: "https://github.com/carlosalbertoxw" },
  { name: "YouTube", url: "https://www.youtube.com/carlosalbertoxw" },
  { name: "TikTok", url: "https://www.tiktok.com/@carlosalbertoxw" },
  { name: "Instagram", url: "https://www.instagram.com/carlosalbertoxw" },
  { name: "X (Twitter)", url: "https://www.x.com/carlosalbertoxw" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/carlosalbertoxw" },
] as const;

// Imagen para compartir en redes: la genera src/app/og.png/route.tsx y la declara
// la metadata de layout.tsx
export const ogImage = {
  url: "/og.png",
  type: "image/png",
  width: 1200,
  height: 630,
  alt: "Carlos Alberto",
};
