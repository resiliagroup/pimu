import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Address } from "viem";
import {
  allowedAccount,
  remember,
  remembered,
  walletLinks,
  watchWallets,
  type Wallet,
} from "@/lib/wallets";

type Connection = {
  me?: Address;
  wallet?: Wallet;
  /** Opens the window to choose, see or leave a wallet. */
  open: () => void;
};

const Connected = createContext<Connection>({ open: () => {} });
export const useWallet = () => useContext(Connected);

const short = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;

/** One wallet for the whole page. Everything that sends something uses the one chosen here. */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [wallet, setWallet] = useState<Wallet>();
  const [me, setMe] = useState<Address>();
  const [asking, setAsking] = useState<string>();
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);
  const [phone, setPhone] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const returned = useRef(false);

  const leave = useCallback(() => {
    remember(null);
    setMe(undefined);
    setWallet(undefined);
  }, []);

  useEffect(() => setPhone(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)), []);

  useEffect(
    () =>
      watchWallets((found) => {
        setWallets(found);
        // A wallet used here before comes back by itself, without a prompt.
        const last = found.find(({ id }) => id === remembered());
        if (!last || returned.current) return;
        returned.current = true;
        allowedAccount(last).then(
          (account) => {
            if (!account) return;
            setMe(account);
            setWallet(last);
          },
          () => {},
        );
      }),
    [],
  );

  useEffect(() => {
    if (!wallet) return;
    const changed = (accounts: Address[]) => (accounts[0] ? setMe(accounts[0]) : leave());
    wallet.provider.on("accountsChanged", changed);
    return () => wallet.provider.removeListener("accountsChanged", changed);
  }, [wallet, leave]);

  const open = useCallback(() => {
    setProblem("");
    setCopied(false);
    dialog.current?.showModal();
  }, []);

  const pick = async (chosen: Wallet) => {
    if (asking) return;
    setAsking(chosen.id);
    setProblem("");
    const { connect, plainError } = await import("@/lib/cheeks-chain");
    try {
      const account = await connect(chosen.provider);
      returned.current = true;
      setMe(account);
      setWallet(chosen);
      remember(chosen.id);
      dialog.current?.close();
    } catch (error) {
      setProblem(plainError(error));
    } finally {
      setAsking(undefined);
    }
  };

  const value = useMemo(() => ({ me, wallet, open }), [me, wallet, open]);
  const missing = walletLinks(typeof window === "undefined" ? "" : window.location.href).filter(
    ({ name }) => !wallets.some((known) => known.name === name),
  );

  return (
    <Connected.Provider value={value}>
      {children}
      <dialog
        ref={dialog}
        className="wallets"
        aria-labelledby="wallets-title"
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
      >
        <div>
          <header>
            <h2 id="wallets-title">{me ? "Your wallet" : "Connect a wallet"}</h2>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </header>
          {me && wallet ? (
            <>
              <p className="mine">
                <Icon wallet={wallet} />
                <span>
                  <b>{wallet.name}</b>
                  {short(me)}
                </span>
              </p>
              <div className="row">
                <button
                  type="button"
                  className="btn white"
                  onClick={() =>
                    void navigator.clipboard.writeText(me).then(
                      () => setCopied(true),
                      () => setProblem("Copying did not work."),
                    )
                  }
                >
                  {copied ? "Copied" : "Copy address"}
                </button>
                <button type="button" className="btn white" onClick={leave}>
                  Disconnect
                </button>
              </div>
            </>
          ) : (
            <ul>
              {wallets.map((found) => (
                <li key={found.id}>
                  <button type="button" onClick={() => void pick(found)} aria-disabled={!!asking}>
                    <Icon wallet={found} />
                    <b>{found.name}</b>
                    <small>{asking === found.id ? "Answer in your wallet" : "Ready"}</small>
                  </button>
                </li>
              ))}
              {missing.map(({ name, href, install }) => (
                <li key={name}>
                  <a href={phone ? href : install}>
                    <Icon wallet={{ name }} />
                    <b>{name}</b>
                    <small>{phone ? "Open the app" : "Install"}</small>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p role="status">{problem}</p>
          <p>
            {me
              ? "Disconnecting here does not move anything. What you tucked in stays yours."
              : "Phantom, Rabby, Coinbase, Bitget, Trust and others show up here once they are installed."}
          </p>
          <p>
            <b>Pimu never asks for your recovery phrase.</b> If a page does, close it.
          </p>
        </div>
      </dialog>
    </Connected.Provider>
  );
}

function Icon({ wallet }: { wallet: Pick<Wallet, "name" | "icon"> }) {
  return wallet.icon ? (
    <img src={wallet.icon} alt="" width={44} height={44} />
  ) : (
    <i aria-hidden>{wallet.name[0]}</i>
  );
}

/** Top right on the page: connect, or the wallet in use. */
export function WalletButton() {
  const { me, wallet, open } = useWallet();
  return (
    <button type="button" className="btn connect" onClick={open}>
      {me && wallet ? (
        <>
          {wallet.icon ? <img src={wallet.icon} alt={wallet.name} width={28} height={28} /> : null}
          {short(me)}
        </>
      ) : (
        "Connect"
      )}
    </button>
  );
}
