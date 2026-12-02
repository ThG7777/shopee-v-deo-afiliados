import { createFileRoute } from "@tanstack/react-router";

const ALLOWED_HOST_SUFFIXES = [
  ".shopee.com.br",
  ".susercontent.com",
  ".shopeemobile.com",
];

export const Route = createFileRoute("/api/image-proxy")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const urlParam = new URL(request.url).searchParams.get("url");
        if (!urlParam) {
          return new Response("Missing url parameter", { status: 400 });
        }

        let target: URL;
        try {
          target = new URL(urlParam);
        } catch {
          return new Response("Invalid url", { status: 400 });
        }

        const isAllowed =
          target.protocol === "https:" &&
          ALLOWED_HOST_SUFFIXES.some((suffix) => target.hostname.endsWith(suffix));

        if (!isAllowed) {
          return new Response("Host not allowed", { status: 403 });
        }

        const upstream = await fetch(target.toString(), { redirect: "manual" });
        if (!upstream.ok || (upstream.status >= 300 && upstream.status < 400)) {
          return new Response("Failed to fetch image", { status: 502 });
        }

        const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
        const body = await upstream.arrayBuffer();

        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=86400",
          },
        });
      },
    },
  },
});