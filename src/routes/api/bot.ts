import { timingSafeEqual } from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import { runBot } from "@/lib/bot.server";

const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Called by the schedule in vercel.json. Off until CRON_SECRET and PIMU_BOT_KEY are set in Vercel. */
export const Route = createFileRoute("/api/bot")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const secret = process.env.CRON_SECRET;
        const key = process.env.PIMU_BOT_KEY;
        const header = request.headers.get("authorization") ?? "";
        if (!secret || !same(header, `Bearer ${secret}`))
          return new Response(null, { status: 401 });
        if (!key) return Response.json({ did: ["no bot wallet yet"] });
        try {
          const result = await runBot(key);
          console.log("bot", JSON.stringify(result));
          return Response.json(result);
        } catch (error) {
          // Never the whole error: only its first line, so nothing about the key can reach the log.
          const text = error instanceof Error ? error.message.split("\n")[0] : "unknown";
          console.error("bot failed", text.replaceAll(key.replace(/^0x/, ""), "***"));
          return new Response(null, { status: 500 });
        }
      },
    },
  },
});
