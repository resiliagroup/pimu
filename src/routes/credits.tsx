import { createFileRoute } from "@tanstack/react-router";
import { Shell, Window } from "@/components/pimu/shell";

export const Route = createFileRoute("/credits")({
  component: CreditsPage,
  head: () => ({
    meta: [
      { title: "Credits · Pimuko" },
      { name: "description", content: "The open-source work Pimuko is built on, and its licences." },
    ],
  }),
});

function CreditsPage() {
  return (
    <Shell crumb="credits">
      <Window title="Credits">
        <h1 className="text-4xl font-semibold">Built on open source</h1>
        <div className="mt-4 flex max-w-2xl flex-col gap-3 leading-relaxed text-muted">
          <p>
            The Pimuko mobile app is a modified version of the{" "}
            <a className="text-neon underline" href="https://github.com/Blockchains/finagotchi_mobile_app">
              Finagotchi mobile app
            </a>{" "}
            by Djason Gadiou, used under the GNU General Public License, version 3.
          </p>
          <p>
            Our version is under the same licence. The full source, the licence and a list of changes are in the{" "}
            <a className="text-neon underline" href="https://github.com/resiliagroup/pimu">
              Pimuko repository
            </a>
            , in the <code>mobile</code> folder.
          </p>
          <p>Pimuko is a separate project. It is not affiliated with or endorsed by Finagotchi Inc.</p>
          <p>This website and its pet are separate code and do not use the app&apos;s source.</p>
        </div>
      </Window>
    </Shell>
  );
}
