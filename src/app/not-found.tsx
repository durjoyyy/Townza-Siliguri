import Link from "next/link";
import { Engine } from "@/components/today/Engine";

export default function NotFound() {
  return (
    <section className="not-found container">
      <Engine />
      <h1>This train doesn&apos;t stop here</h1>
      <p>The page moved or never existed.</p>
      <Link className="source-link" href="/">Back to today</Link>
    </section>
  );
}
