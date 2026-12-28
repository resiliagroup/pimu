import { useCallback, useEffect, useState } from "react";
import type { Address } from "viem";
import { Stage, eth, pimu } from "@/components/cheeks";
import {
  act,
  connect,
  plainError,
  readCheeks,
  readSneezes,
  type Action,
  type LiveView,
} from "@/lib/cheeks-chain";
import { allowedAccount, remember, remembered, type Wallet } from "@/lib/wallets";
import { ConnectWallet } from "@/components/connect-wallet";
import { SneezeLog } from "@/components/sneezes";
import { CHEEKS_ADDRESS } from "@/lib/cheeks";
import type { Sneeze } from "@/lib/sneeze";

const EVERY = 4000;

export default function CheeksLive() {
  const [me, setMe] = useState<Address>();
  const [wallet, setWallet] = useState<Wallet>();
  const [view, setView] = useState<LiveView>();
  const [readAt, setReadAt] = useState(0);
  const [, setBeat] = useState(0);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [lost, setLost] = useState(false);
  const [sneezes, setSneezes] = useState<Sneeze[] | "failed">();

  const refresh = useCallback(async () => {
    try {
      setView(await readCheeks(me));
      setReadAt(Date.now());
      setLost(false);
    } catch {
      setLost(true);
    }
  }, [me]);

  useEffect(() => {
    void refresh();
    const read = window.setInterval(
      () => document.visibilityState === "visible" && void refresh(),
      EVERY,
    );
    const beat = window.setInterval(() => setBeat((n) => n + 1), 1000);
    return () => {
      window.clearInterval(read);
      window.clearInterval(beat);
    };
  }, [refresh]);

  const breath = view?.breath;
  useEffect(() => {
    if (breath === undefined) return;
    let current = true;
    readSneezes(me).then(
      (all) => current && setSneezes(all),
      () => current && setSneezes("failed"),
    );
    return () => {
      current = false;
    };
  }, [breath, me]);

  const leave = useCallback(() => {
    remember(null);
    setMe(undefined);
    setWallet(undefined);
  }, []);

  useEffect(() => {
    if (!wallet) return;
    const changed = (accounts: Address[]) => (accounts[0] ? setMe(accounts[0]) : leave());
    wallet.provider.on("accountsChanged", changed);
    return () => wallet.provider.removeListener("accountsChanged", changed);
  }, [wallet, leave]);

  const pick = (chosen: Wallet) =>
    void run(async () => {
      const account = await connect(chosen.provider);
      setMe(account);
      setWallet(chosen);
      remember(chosen.id);
    }, "Connected.");

  // A wallet used here before comes back by itself, without a prompt.
  const back = useCallback(async (wallets: Wallet[]) => {
    const last = wallets.find(({ id }) => id === remembered());
    const account = last && (await allowedAccount(last).catch(() => undefined));
    if (!account) return;
    setMe(account);
    setWallet(last);
  }, []);

  const run = async (work: () => Promise<unknown>, after: string) => {
    if (busy) return;
    setBusy(true);
    setNote("Waiting for your wallet and the chain…");
    try {
      await work();
      await refresh();
      setNote(after);
    } catch (error) {
      setNote(plainError(error));
    } finally {
      setBusy(false);
    }
  };
  const send = (action: Action, after: string) =>
    run(() => act(wallet!.provider, me!, action), after);

  if (!view)
    return (
      <p role="status">
        {lost ? "The chain is not answering. Trying again." : "Reading the chain…"}
      </p>
    );

  // Between two reads the clock runs on its own.
  const left = Math.max(0, view.secondsLeft - Math.floor((Date.now() - readAt) / 1000));
  const shown = { ...view, secondsLeft: left };
  const valid = /^\d+(\.\d{1,18})?$/.test(amount) && Number(amount) > 0;

  return (
    <>
      {lost ? <p className="badge">The chain is not answering. These numbers may be old.</p> : null}
      <dl className="totals">
        <div>
          <dt>Tucked in by everyone</dt>
          <dd>{pimu(view.everyone)}</dd>
        </div>
        <div>
          <dt>Sneezes so far</dt>
          <dd>{view.breath}</dd>
        </div>
        <div>
          <dt>ETH sneezed out so far</dt>
          <dd>
            {Array.isArray(sneezes) ? eth(sneezes.reduce((sum, { pot }) => sum + pot, 0)) : "…"}
          </dd>
        </div>
      </dl>
      <Stage
        view={shown}
        busy={busy || !me}
        onMove={(move) => void send({ do: move }, move === "hold" ? "Held in." : "Tickled.")}
      >
        {me ? (
          <div className="wallet">
            <p>
              {wallet?.name}, {me.slice(0, 6)}…{me.slice(-4)}.{" "}
              <button type="button" className="plain" onClick={leave}>
                Use another wallet
              </button>
            </p>
            {view.due ? (
              <button
                type="button"
                className="btn white"
                aria-disabled={busy}
                onClick={() =>
                  void send(
                    { do: "poke" },
                    view.due === "sneeze" ? "ACHOO!" : "Done. The cheeks are up to date.",
                  )
                }
              >
                {view.due === "sneeze"
                  ? "Time is up: let it sneeze"
                  : "The cheeks look full: wake the nose"}
              </button>
            ) : null}
            <label>
              PIMU to move. You hold {pimu(view.wallet)}.
              <input
                inputMode="decimal"
                value={amount}
                placeholder="100000"
                onChange={(event) => setAmount(event.target.value.replace(/[,\s]/g, ""))}
              />
            </label>
            <div className="row">
              <button
                type="button"
                className="btn white"
                aria-disabled={busy || !valid || view.phase === "itching"}
                onClick={() =>
                  valid &&
                  view.phase !== "itching" &&
                  void send({ do: "tuck", amount }, "Tucked in.")
                }
              >
                Tuck in
              </button>
              <button
                type="button"
                className="btn white"
                aria-disabled={busy || !valid || !view.myTucked}
                onClick={() =>
                  valid &&
                  view.myTucked &&
                  void send({ do: "untuck", amount }, "Back in your wallet.")
                }
              >
                Take out
              </button>
              <button
                type="button"
                className="btn white"
                aria-disabled={busy || !view.owed}
                onClick={() => view.owed && void send({ do: "collect" }, "Collected.")}
              >
                Collect {eth(view.owed)}
              </button>
            </div>
          </div>
        ) : (
          <ConnectWallet busy={busy} onPick={pick} onFound={back} />
        )}
        <p role="status">{note}</p>
        <p>
          <a href={`https://robinhoodchain.blockscout.com/address/${CHEEKS_ADDRESS}`}>
            Read the contract
          </a>
          .
        </p>
      </Stage>
      {sneezes === "failed" ? (
        <p>
          The list of sneezes could not be read.{" "}
          <a href={`https://robinhoodchain.blockscout.com/address/${CHEEKS_ADDRESS}?tab=logs`}>
            See them on the chain
          </a>
          .
        </p>
      ) : sneezes ? (
        <SneezeLog sneezes={sneezes} />
      ) : null}
    </>
  );
}
