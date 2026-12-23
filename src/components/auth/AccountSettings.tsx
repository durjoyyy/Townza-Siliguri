"use client";

import { useState } from "react";
import { browserAuth } from "@/lib/auth/client";

export function AccountSettings({ name: initial, email, phone, google, createdAt }: {
  name: string; email: string; phone: string; google: boolean; createdAt: string;
}) {
  const [name, setName] = useState(initial);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveName() {
    const client = browserAuth();
    if (!client) { setMessage("Sign-in is not configured."); return; }
    const trimmed = name.trim();
    if (!trimmed) { setMessage("Enter a display name."); return; }
    setBusy(true); setMessage("");
    const { error } = await client.auth.updateUser({ data: { full_name: trimmed } });
    setBusy(false);
    setMessage(error ? "Couldn't update your name. Please try again." : "Display name updated.");
  }

  async function linkGoogle() {
    const client = browserAuth();
    if (!client) { setMessage("Sign-in is not configured."); return; }
    setBusy(true); setMessage("");
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", "/account");
    const { error } = await client.auth.linkIdentity({ provider: "google", options: { redirectTo: callback.toString() } });
    if (error) { setMessage("Couldn't link Google. It may already belong to another account, or linking may not be enabled."); setBusy(false); }
  }

  return <div className="auth-panel">
    <h1>Account settings</h1>
    <label className="auth-label">Display name<input value={name} onChange={event => setName(event.target.value)} maxLength={100} /></label>
    <button className="source-link" type="button" disabled={busy} onClick={saveName}>Save name</button>
    <p>Email: {email || "Not available"}</p>
    <p>Verified mobile: {phone || "Not available"}</p>
    <p>Google: {google ? "Connected" : "Not connected"}</p>
    <p>Member since: {new Date(createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long" })}</p>
    {!google && <button className="auth-google" type="button" disabled={busy} onClick={linkGoogle}>Connect Google</button>}
    <p>Linking a mobile number is not yet available. Your existing guest favourites remain on this device.</p>
    {message && <p role="status">{message}</p>}
  </div>;
}
