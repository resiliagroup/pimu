import { useEffect, useState } from "react";
import { walletLinks, watchWallets, type Wallet } from "@/lib/wallets";

/** One button for each wallet in the browser. Without any, ways to open the page in a wallet app. */
export function ConnectWallet({
  busy,
  onPick,
  onFound,
}: {
  busy: boolean;
  onPick: (wallet: Wallet) => void;
  onFound: (wallets: Wallet[]) => void;
}) {
  const [wallets, setWallets] = useState<Wallet[]>();
  useEffect(
    () =>
      watchWallets((found) => {
        setWallets(found);
        onFound(found);
      }),
    [onFound],
  );

  if (!wallets) return <p>Looking for a wallet…</p>;
  if (!wallets.length)
    return (
      <div className="wallet">
        <p>
          <b>No wallet found in this browser.</b> On a phone, open this page in your wallet app. On
          a computer, install its browser extension and reload.
        </p>
        <div className="row">
          {walletLinks(window.location.href).map(({ name, href }) => (
            <a key={name} className="btn white" href={href}>
              Open in {name}
            </a>
          ))}
        </div>
      </div>
    );
  return (
    <div className="wallet">
      <p>
        <b>Connect a wallet</b>
      </p>
      <div className="row">
        {wallets.map((wallet) => (
          <button
            key={wallet.id}
            type="button"
            className="btn white"
            aria-disabled={busy}
            onClick={() => !busy && onPick(wallet)}
          >
            {wallet.icon ? <img src={wallet.icon} alt="" width={32} height={32} /> : null}
            {wallet.name}
          </button>
        ))}
      </div>
    </div>
  );
}
