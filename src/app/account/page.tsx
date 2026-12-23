import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountSettings } from "@/components/auth/AccountSettings";
import { serverAuth } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Account settings" };

export default async function AccountPage() {
  const client = await serverAuth();
  if (!client) return <section className="section container"><h1>Account settings</h1><p>Sign-in is not configured yet.</p><Link className="text-link" href="/">Continue browsing</Link></section>;
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) redirect("/login?next=%2Faccount");
  return <section className="section container">
    <AccountSettings name={typeof user.user_metadata.full_name === "string" ? user.user_metadata.full_name : ""}
      email={user.email_confirmed_at ? user.email ?? "" : ""}
      phone={user.phone_confirmed_at ? user.phone ?? "" : ""}
      google={user.identities?.some(identity => identity.provider === "google") ?? false}
      createdAt={user.created_at} />
  </section>;
}
