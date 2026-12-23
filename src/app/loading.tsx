import { Engine } from "@/components/today/Engine";

export default function Loading() {
  return <div role="status" className="loading"><Engine /><p>Loading</p></div>;
}
