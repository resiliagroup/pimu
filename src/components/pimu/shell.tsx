import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/app", label: "App" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/docs", label: "Docs" },
] as const;

const FOOT = [
  { to: "/firmware", label: "Rules" },
  { to: "/brand", label: "Brand" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
  { to: "/credits", label: "Credits" },
  { to: "/delete-account", label: "Clear pet" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight">
            Pimuko<span className="text-neon">.</span>
          </Link>
          <nav className="flex flex-wrap gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex min-h-11 items-center px-3 text-sm ${path === item.to ? "text-neon" : "text-muted"}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex gap-2">
            <Link to="/app" className="inline-flex min-h-11 items-center bg-neon px-4 text-sm font-medium text-neon-ink">
              Play
            </Link>
            <Link to="/pre-order" className="inline-flex min-h-11 items-center border border-line px-4 text-sm">
              Hatch
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-muted">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {FOOT.map((item) => (
              <Link key={item.to} to={item.to} className="inline-flex min-h-11 items-center">
                {item.label}
              </Link>
            ))}
            <Link to="/hack" className="inline-flex min-h-11 items-center text-neon">
              Hack it
            </Link>
          </div>
          <p className="max-w-xl leading-relaxed">
            Not financial advice. Pimuko is not a broker. A Pimu stays in this browser. Nothing here is a share, a
            device, or a payment.
          </p>
        </div>
      </footer>
    </div>
  );
}
