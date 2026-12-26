import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

const LINKS = [
  { to: "/play", label: "Play" },
  { to: "/hatch", label: "New pet" },
  { to: "/book", label: "Book" },
  { to: "/how", label: "How" },
  { to: "/about", label: "About" },
] as const;

export function Shell({
  children,
  crumb,
  extra,
}: {
  children: ReactNode;
  crumb?: string;
  extra?: ReactNode;
}) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
          <Link to="/" className="inline-flex min-h-11 items-center font-semibold tracking-tight">
            Pimuko{crumb ? ` › ${crumb}` : ""}
          </Link>
          <nav className="flex flex-wrap gap-1">
            {LINKS.map((item) => {
              const on = path === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex min-h-11 items-center px-3 text-sm ${
                    on ? "bg-neon text-neon-ink" : "text-muted hover:text-fg"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {extra ? <div className="ml-auto">{extra}</div> : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-4">{children}</main>
    </div>
  );
}

export function Window({
  title,
  children,
  hot = false,
}: {
  title: string;
  children: ReactNode;
  hot?: boolean;
}) {
  return (
    <section className={`border bg-bg ${hot ? "border-neon" : "border-line"}`}>
      <h2 className="border-b border-line bg-surface px-3 py-2 text-xs tracking-[0.16em] text-muted uppercase">
        {title}
      </h2>
      <div className="p-4">{children}</div>
    </section>
  );
}
