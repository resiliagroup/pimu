import { createFileRoute } from "@tanstack/react-router";
import { Packs } from "@/components/packs";

/** Practice with made-up PIMU, linked from nowhere. Real packs need the legal sign-off first. */
export const Route = createFileRoute("/packs")({
  head: () => ({
    meta: [{ title: "Pimu packs: practice" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: Packs,
});
