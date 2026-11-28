import { createFileRoute } from "@tanstack/react-router";
import AnalyzerApp from "@/components/AnalyzerApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Analizador de Flujo Narrativo Fractal" },
      {
        name: "description",
        content:
          "Laboratorio de ingeniería narrativa fractal y álgebra de planos relacionales.",
      },
      { property: "og:title", content: "Analizador de Flujo Narrativo Fractal" },
      {
        property: "og:description",
        content:
          "Laboratorio de ingeniería narrativa fractal y álgebra de planos relacionales.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyzerApp,
});
