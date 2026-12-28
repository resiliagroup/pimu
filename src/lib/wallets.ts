import type { Address, EIP1193Provider } from "viem";

/** A wallet found in this browser. */
export type Wallet = { id: string; name: string; icon?: string; provider: EIP1193Provider };

type Injected = EIP1193Provider & { isMetaMask?: boolean; isOkxWallet?: boolean };
type Announced = CustomEvent<{
  info: { rdns: string; name: string; icon: string };
  provider: EIP1193Provider;
}>;

declare global {
  interface Window {
    ethereum?: Injected;
    okxwallet?: Injected;
  }
}

const found = new Map<string, Wallet>();

/**
 * Finds every wallet in the browser. Newer ones announce themselves (EIP-6963), so two can live side
 * by side. Older ones only leave an object on the page.
 */
export function watchWallets(onChange: (wallets: Wallet[]) => void) {
  const tell = () => onChange([...found.values()]);
  const announced = (event: Event) => {
    const { info, provider } = (event as Announced).detail;
    for (const [id, wallet] of found)
      if (id.startsWith("page:") && (wallet.provider === provider || wallet.name === info.name))
        found.delete(id);
    found.set(info.rdns, { id: info.rdns, name: info.name, icon: info.icon, provider });
    tell();
  };
  const leftOnPage = () => {
    const add = (id: string, name: string, provider?: EIP1193Provider) => {
      const known = [...found.values()].some(
        (wallet) => wallet.provider === provider || wallet.name === name,
      );
      if (provider && !known) found.set(id, { id, name, provider });
    };
    add("page:okx", "OKX Wallet", window.okxwallet);
    const { ethereum } = window;
    if (ethereum?.isOkxWallet) add("page:okx", "OKX Wallet", ethereum);
    else if (ethereum?.isMetaMask) add("page:metamask", "MetaMask", ethereum);
    else add("page:other", "Browser wallet", found.size ? undefined : ethereum);
    tell();
  };
  window.addEventListener("eip6963:announceProvider", announced);
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  // Phone wallets can put their object on the page a moment late.
  const late = window.setTimeout(leftOnPage, 400);
  return () => {
    window.clearTimeout(late);
    window.removeEventListener("eip6963:announceProvider", announced);
  };
}

/** On a phone, links that open this page in the wallet's own browser. On a computer, where to get it. */
export function walletLinks(url: string) {
  const inOkx = `okx://wallet/dapp/url?dappUrl=${encodeURIComponent(url)}`;
  return [
    {
      name: "MetaMask",
      href: `https://link.metamask.io/dapp/${url.replace(/^https?:\/\//, "")}`,
      install: "https://metamask.io/download",
    },
    {
      name: "OKX Wallet",
      href: `https://web3.okx.com/download?deeplink=${encodeURIComponent(inOkx)}`,
      install: "https://web3.okx.com/download",
    },
  ];
}

const KEY = "pimu-wallet";

export const remember = (id: string | null) => {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the visitor picks the wallet again next time.
  }
};

export const remembered = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/** The account this site may already see. Never opens the wallet. */
export async function allowedAccount(wallet: Wallet): Promise<Address | undefined> {
  const accounts = await wallet.provider.request({ method: "eth_accounts" });
  return accounts[0];
}
