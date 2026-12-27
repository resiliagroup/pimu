import { createFileRoute } from "@tanstack/react-router";
import { Packs } from "@/components/packs";

/** Practice only, and linked from nowhere. Must not reach production before the legal sign-off. */
export const Route = createFileRoute("/packs")({
  head: () => ({
    meta: [{ title: "Pimu packs: practice" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: Packs,
});
