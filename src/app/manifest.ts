import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Trip Decider",
    short_name: "Trip",
    description: "Almaty won part 1. Compare six places for part 2 and let the group decide.",
    start_url: "/",
    display: "standalone",
    background_color: "#efefed",
    theme_color: "#1b1c1f",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
