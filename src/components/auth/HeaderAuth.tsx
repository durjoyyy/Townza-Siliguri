"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { browserAuth } from "@/lib/auth/client";
import { Dropdown } from "../ui/Dropdown";

export function HeaderAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const client = browserAuth();
    if (!client) return;
    let active = true;
    void client.auth.getUser().then(({ data, error }) => {
      if (active && !error) setUser(data.user);
    });
    const { data } = client.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  async function signOut() {
    const client = browserAuth();
    if (!client) { setError("Sign-out is unavailable because authentication is not configured."); return; }
    const { error } = await client.auth.signOut();
    if (error) { setError("Could not sign out. Please try again."); return; }
    router.replace("/");
    router.refresh();
  }

  if (!user) return <Link href="/login" className="text-link auth-signin">Sign in</Link>;
  return <Dropdown className="auth-menu" label="Account menu" summary={<UserRound size={19} aria-hidden="true" />}>
    <nav aria-label="Account">
      <Link href="/my-townza">My Townza</Link>
      <Link href="/saved">Saved items</Link>
      <Link href="/account">Account settings</Link>
      <button type="button" onClick={signOut}>Sign out</button>
      {error && <p role="alert">{error}</p>}
    </nav>
  </Dropdown>;
}
