import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ujwala Roadways",
    short_name: "Ujwala",
    description:
      "Loading, dispatch entry, and pre-printed GST Tax Invoice app for Ujwala Roadways.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2d7a5e",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
