export type CurationProvider = "gemini" | "groq";

export function curationProviderStatus(): {
  provider: CurationProvider | null;
  label: string;
  error: string | null;
} {
  const provider = process.env.CURATION_PROVIDER?.trim().toLowerCase() || "gemini";
  if (provider !== "gemini" && provider !== "groq") {
    return { provider: null, label: "Not configured", error: "Set CURATION_PROVIDER to groq or gemini in .env.local." };
  }
  const label = provider === "groq" ? "Groq" : "Gemini";
  const keyName = provider === "groq" ? "GROQ_API_KEY" : "GEMINI_API_KEY";
  return {
    provider,
    label,
    error: process.env[keyName]?.trim() ? null : `${keyName} is missing. Add it to .env.local and restart the dev server.`,
  };
}
