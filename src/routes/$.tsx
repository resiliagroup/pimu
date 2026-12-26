import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

/** Pages the site used to have. Old links land on Pimu instead of a dead end. */
const RETIRED = [
  "community",
  "companion",
  "how",
  "journal",
  "privacy",
  "reserve",
  "stone",
  "terms",
];

export const Route = createFileRoute("/$")({
  beforeLoad: ({ params }) => {
    if (RETIRED.includes((params._splat ?? "").split("/")[0]))
      throw redirect({ to: "/", statusCode: 301 });
    throw notFound();
  },
});
