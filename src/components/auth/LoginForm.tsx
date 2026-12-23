"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { browserAuth } from "@/lib/auth/client";
import { indianPhone } from "@/lib/auth/config";

const captchaSiteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY;

export function LoginForm({ next, callbackError }: { next: string; callbackError: boolean }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [captcha, setCaptcha] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(callbackError ? "Google sign-in was cancelled or could not be completed. Please try again." : "");
  const [until, setUntil] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const widget = useRef<HCaptcha>(null);

  useEffect(() => {
    if (!until) return;
    const tick = () => setSeconds(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [until]);

  async function google() {
    const client = browserAuth();
    if (!client) { setError("Sign-in is not configured yet."); return; }
    setError(""); setBusy(true);
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", next);
    try {
      const { error } = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback.toString() } });
      if (error) {
        console.error("Could not start Google sign-in:", error.code);
        setError("Google sign-in could not be started. Please try again.");
        setBusy(false);
      }
    } catch (error) {
      console.error("Could not start Google sign-in:", error);
      setError("Could not reach the sign-in service. Check your connection and try again.");
      setBusy(false);
    }
  }

  async function sendOtp() {
    const formatted = indianPhone(phone);
    if (!formatted) { setError("Enter a valid 10-digit Indian mobile number."); return; }
    if (!captchaSiteKey || !captcha) { setError("Complete the security check before requesting a code."); return; }
    if (Date.now() < until) { setError("Please wait before requesting another code."); return; }
    const client = browserAuth();
    if (!client) { setError("Sign-in is not configured yet."); return; }
    setError(""); setBusy(true);
    const { error } = await client.auth.signInWithOtp({ phone: formatted, options: { captchaToken: captcha } });
    widget.current?.resetCaptcha();
    setCaptcha("");
    setBusy(false);
    if (error) {
      setError(error.status === 429 ? "Too many requests. Please wait and try again." : "We couldn't send a code. Check your number and try again.");
      return;
    }
    setSentTo(formatted); setCode(["", "", "", "", "", ""]); setSeconds(60); setUntil(Date.now() + 60000);
  }

  async function verify() {
    if (!/^\d{6}$/.test(code.join(""))) { setError("Enter the complete six-digit code."); return; }
    const client = browserAuth();
    if (!client) { setError("Sign-in is not configured yet."); return; }
    setError(""); setBusy(true);
    const { error } = await client.auth.verifyOtp({ phone: sentTo, token: code.join(""), type: "sms" });
    if (error) {
      setError(error.status === 429 ? "Too many attempts. Please wait before trying again." : "The code is incorrect or expired. Please try again or request another.");
      setBusy(false); return;
    }
    router.replace(next); router.refresh();
  }

  function setDigit(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (!digits) { setCode(current => current.map((item, i) => i === index ? "" : item)); return; }
    setCode(current => {
      const result = [...current];
      digits.slice(0, 6 - index).split("").forEach((digit, offset) => { result[index + offset] = digit; });
      return result;
    });
    inputs.current[Math.min(index + digits.length, 5)]?.focus();
  }

  return <div className="auth-panel">
    <h1>{sentTo ? "Verify your number" : "Welcome to Townza"}</h1>
    <p>{sentTo ? `We sent a verification code to +91 ${sentTo.slice(3, 8)} ${sentTo.slice(8)}.` : "Your city. Your discoveries."}</p>
    {!sentTo ? <>
      <button className="auth-google" type="button" disabled={busy} onClick={google}>Continue with Google</button>
      <p className="auth-divider">OR CONTINUE WITH MOBILE</p>
      <label className="auth-label">Mobile number
        <span className="auth-phone"><span>+91</span><input type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={event => setPhone(event.target.value)} placeholder="10-digit mobile number" /></span>
      </label>
    </> : <>
      <div className="auth-otp" role="group" aria-label="Six-digit verification code">
        {code.map((digit, index) => <input key={index} ref={element => { inputs.current[index] = element; }} aria-label={`Digit ${index + 1}`} type="text" inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"} value={digit}
          onChange={event => setDigit(index, event.target.value)}
          onPaste={event => { event.preventDefault(); setDigit(index, event.clipboardData.getData("text")); }}
          onKeyDown={event => { if (event.key === "Backspace" && !digit && index > 0) { inputs.current[index - 1]?.focus(); setDigit(index - 1, ""); } }} />)}
      </div>
      <button className="source-link auth-submit" type="button" disabled={busy} onClick={verify}>{busy ? "Verifying..." : "Verify code"}</button>
      <button className="text-link" type="button" disabled={busy} onClick={() => { setSentTo(""); setCode(["", "", "", "", "", ""]); setError(""); }}>Change mobile number</button>
    </>}
    {captchaSiteKey ? <HCaptcha ref={widget} size="compact" sitekey={captchaSiteKey} onVerify={setCaptcha} onExpire={() => setCaptcha("")} onError={() => { setCaptcha(""); setError("Security check failed. Please try again."); }} /> : <p>Mobile sign-in is unavailable until the security check is configured.</p>}
    <button className="source-link auth-submit" type="button" disabled={busy || seconds > 0 || !captchaSiteKey} onClick={sendOtp}>
      {busy ? "Please wait..." : sentTo ? (seconds > 0 ? `Resend code in ${seconds}s` : "Resend code") : "Send OTP"}
    </button>
    {error && <p role="alert" className="auth-error">{error}</p>}
    <p>Our <Link href="/about#terms">Terms of Service</Link> and <Link href="/about#privacy">Privacy Policy</Link> are being prepared.</p>
    <Link href="/" className="text-link">Continue browsing without signing in</Link>
  </div>;
}
