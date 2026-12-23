import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Engine } from "@/components/today/Engine";
import { safeDestination } from "@/lib/auth/config";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const params = await searchParams;
  return <section className="section container login-layout">
    <div className="login-pitch">
      <div>
        <h2>Got something happening in town?</h2>
        <p>Explore Townza and fill in our forms without an account. Sign in when you&apos;re ready to submit an event.</p>
      </div>
      <Engine />
    </div>
    <LoginForm next={safeDestination(params.next)} callbackError={params.error === "callback"} />
  </section>;
}
