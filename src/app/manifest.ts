import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Thijs Fit",
    short_name: "Thijs Fit",
    description: "Persoonlijk dashboard voor training, voeding en herstel.",
    start_url: "/",
    display: "standalone",
    background_color: "#111415",
    theme_color: "#111415",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
