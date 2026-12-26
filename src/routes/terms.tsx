import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { Legal } from "@/components/site/prose";

export const Route = createFileRoute("/terms")({
  component: Terms,
});

function Terms() {
  const t = useCopy();
  return (
    <SiteFrame title={t.terms.title}>
      <Legal {...t.terms} />
    </SiteFrame>
  );
}
