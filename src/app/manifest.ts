import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Snowboard Trip Decider",
    short_name: "Snow Trip",
    description: "Compare four snowboard trips and let the group decide.",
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
