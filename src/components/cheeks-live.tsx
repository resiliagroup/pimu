import { useCallback, useEffect, useState } from "react";
import { Stage, eth, pimu } from "@/components/cheeks";
import {
  act,
  plainError,
  readCheeks,
  readHistory,
  type Action,
  type History,
  type LiveView,
} from "@/lib/cheeks-chain";
import { useWallet } from "@/components/wallet";
import { Feed } from "@/components/feed";
import { SneezeLog } from "@/components/sneezes";
import { CHEEKS_ADDRESS } from "@/lib/cheeks";

const EVERY = 4000;

export default function CheeksLive() {
  const { me, wallet, open } = useWallet();
  const [view, setView] = useState<LiveView>();
  const [readAt, setReadAt] = useState(0);
  const [, setBeat] = useState(0);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [lost, setLost] = useState(false);
  const [history, setHistory] = useState<History>();
  const [unread, setUnread] = useState(false);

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

  useEffect(() => {
    if (!readAt) return;
    let current = true;
    readHistory(me).then(
      (all) => {
        if (!current) return;
        setHistory(all);
        setUnread(false);
      },
      () => current && setUnread(true),
    );
    return () => {
      current = false;
    };
  }, [readAt, me]);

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
          <dd>{history ? eth(history.sneezes.reduce((sum, { pot }) => sum + pot, 0)) : "…"}</dd>
        </div>
        <div>
          <dt>Wallets tucked in</dt>
          <dd>{history ? history.flow.wallets.toLocaleString("en-US") : "…"}</dd>
        </div>
        <div>
          <dt>Burned in the game</dt>
          <dd>{history ? pimu(history.flow.burned) : "…"}</dd>
        </div>
        <div>
          <dt>Fees dropped into the cheeks</dt>
          <dd>{history ? eth(history.flow.dropped) : "…"}</dd>
        </div>
      </dl>
      <Stage
        view={shown}
        busy={busy || !me}
        onMove={(move) => void send({ do: move }, move === "hold" ? "Held in." : "Tickled.")}
      >
        {me ? (
          <div className="wallet">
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
          <button type="button" className="btn white" onClick={open}>
            Connect a wallet
          </button>
        )}
        <p role="status">{note}</p>
        <p>
          <a href={`https://robinhoodchain.blockscout.com/address/${CHEEKS_ADDRESS}`}>
            Read the contract
          </a>
          .
        </p>
      </Stage>
      {history ? <Feed latest={history.latest} me={me} /> : null}
      {unread && !history ? (
        <p>
          The list of moves could not be read. Trying again.{" "}
          <a href={`https://robinhoodchain.blockscout.com/address/${CHEEKS_ADDRESS}?tab=logs`}>
            See them on the chain
          </a>
          .
        </p>
      ) : history ? (
        <SneezeLog sneezes={history.sneezes} />
      ) : null}
    </>
  );
}
