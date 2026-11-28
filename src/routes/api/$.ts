import { createFileRoute } from "@tanstack/react-router";
import { handlers, makeRes } from "@/lib/analyzer.server";

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const path = new URL(request.url).pathname;
        const handler = handlers[path];
        if (!handler) return Response.json({ error: "Not found" }, { status: 404 });
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Cuerpo inválido." }, { status: 400 });
        }
        return handler({ body }, makeRes());
      },
    },
  },
});
