import { Pimu } from "@/components/pimu";

export function NotFound() {
  return (
    <main className="lost">
      <Pimu full={0.05} mood="sneeze" />
      <h1>ACHOO!</h1>
      <p>This page flew off with the pebbles.</p>
      <a className="btn" href="/">
        Back to Pimu
      </a>
    </main>
  );
}
