import { createFileRoute } from "@tanstack/react-router";
import { CheeksApp } from "@/components/cheeks";
import { WalletButton, WalletProvider } from "@/components/wallet";
import { LIVE } from "@/lib/cheeks";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Pimu app: the cheeks" },
      {
        name: "description",
        content: "See how full Pimu’s cheeks are, tuck PIMU in, take it out and collect your ETH.",
      },
    ],
  }),
  component: App,
});

function App() {
  return (
    <WalletProvider>
      <header className="top">
        <div className="nav">
          <a className="mark" href="https://www.pimuko.xyz/">
            <img src="/pimu/icon.svg" alt="" width={52} height={52} />
            <span>Pimu</span>
          </a>
          <nav aria-label="Pages">
            <a href="https://www.pimuko.xyz/#cheeks">How it works</a>
            <a href="https://www.pimuko.xyz/">Front page</a>
          </nav>
          {LIVE ? <WalletButton /> : null}
        </div>
      </header>
      <CheeksApp />
    </WalletProvider>
  );
}
