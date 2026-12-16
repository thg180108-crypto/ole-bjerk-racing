import { getStore } from "@netlify/blobs";

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

function authorized(req) {
  const expected = process.env.ADMIN_PASSWORD;
  const supplied = req.headers.get("x-admin-password") || "";
  return !!expected && supplied.length === expected.length &&
    supplied === expected;
}

export default async (req) => {
  const path = new URL(req.url).pathname;
  const store = getStore("ole-bjerk-racing-data");

  try {
    if (path === "/api/game/status" && req.method === "GET") {
      const settings = await store.get("settings", { type: "json" }) || { closed: false };
      return json({ closed: !!settings.closed });
    }

    if (path === "/api/game/event" && req.method === "POST") {
      const settings = await store.get("settings", { type: "json" }) || { closed: false };
      if (settings.closed) return json({ error: "Game closed" }, 403);

      const body = await req.json();
      const type = body?.type;
      if (!["start", "finish", "crash"].includes(type)) return json({ error: "Invalid event" }, 400);

      const event = { type, at: new Date().toISOString() };
      if (type === "finish" && Number.isFinite(body.time) && body.time >= 0 && body.time < 86400) {
        event.time = body.time;
      }
      await store.setJSON(`events/${crypto.randomUUID()}`, event);
      return json({ ok: true });
    }

    if (path.startsWith("/api/game/admin/")) {
      if (!authorized(req)) return json({ error: "Feil moderatorpassord" }, 401);

      if (path === "/api/game/admin/stats" && req.method === "GET") {
        const { blobs } = await store.list({ prefix: "events/" });
        const events = [];
        for (const blob of blobs) {
          const event = await store.get(blob.key, { type: "json" });
          if (event) events.push(event);
        }
        const finishes = events.filter(e => e.type === "finish" && Number.isFinite(e.time));
        const settings = await store.get("settings", { type: "json" }) || { closed: false };
        const leaderboard = finishes
          .sort((a, b) => a.time - b.time)
          .slice(0, 20)
          .map((e, i) => ({ rank: i + 1, time: e.time, date: e.at }));
        return json({
          starts: events.filter(e => e.type === "start").length,
          finishes: finishes.length,
          crashes: events.filter(e => e.type === "crash").length,
          closed: !!settings.closed,
          leaderboard
        });
      }

      if ((path === "/api/game/admin/close" || path === "/api/game/admin/open") && req.method === "POST") {
        const closed = path.endsWith("/close");
        await store.setJSON("settings", { closed, changedAt: new Date().toISOString() });
        return json({ ok: true, closed });
      }
      return json({ error: "Unknown admin action" }, 404);
    }

    return json({ error: "Not found" }, 404);
  } catch (error) {
    console.error("Game API error:", error);
    return json({ error: "Serverfeil. Prøv igjen seinare." }, 500);
  }
};

export const config = { path: "/api/game/*" };
