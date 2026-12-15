import { filmPage, filmPhase } from "@/lib/cinema";

export const dynamic = "force-dynamic";

// Reflect the public organiser's notice. A missing or unexpected page is not
// evidence of open sales. Never proxy a visitor's details, code or order.
export async function GET() {
  let paused: boolean | null = null;
  if (filmPhase(Date.now()) === "upcoming") {
    try {
      const response = await fetch(filmPage, {
        redirect: "error",
        signal: AbortSignal.timeout(3500),
        headers: { Accept: "text/html" },
      });
      if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
        const html = await response.text();
        if (html.includes("oderzhimost-2026-12-20") && html.includes("wc-tickets")) {
          paused = /<aside\b[^>]*\bticket-sales-notice\b|Покупка билетов временно недоступна/i.test(html);
        }
      }
    } catch {
      // Both links and the direct support address remain available independently.
    }
  }
  return Response.json({ paused }, {
    headers: { "Cache-Control": paused === null ? "public, max-age=30" : "public, max-age=120, s-maxage=120" },
  });
}
