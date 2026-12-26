import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame, useCopy } from "@/components/site/frame";
import { Legal } from "@/components/site/prose";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
});

function Privacy() {
  const t = useCopy();
  return (
    <SiteFrame title={t.privacy.title}>
      <Legal {...t.privacy} />
    </SiteFrame>
  );
}
