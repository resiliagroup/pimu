import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

const LINKS = [
  { to: "/play", label: "Play" },
  { to: "/hatch", label: "Hatch" },
  { to: "/book", label: "Book" },
  { to: "/how", label: "How" },
  { to: "/about", label: "About" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
          <Link to="/" className="mr-2 inline-flex min-h-11 items-center font-semibold tracking-tight">
            Pimu
          </Link>
          <nav className="flex flex-wrap gap-1">
            {LINKS.map((item) => {
              const on = path === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${
                    on ? "bg-neon text-neon-ink" : "text-muted hover:text-fg"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-8">{children}</main>
    </div>
  );
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <p className="text-xs tracking-[0.18em] text-muted uppercase">{title}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}
