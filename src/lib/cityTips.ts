export const tipKinds = [
  { id: "event", label: "Something's happening", prompt: "What's happening?", example: "Open mic at our café, anyone can join" },
  { id: "update", label: "Local update", prompt: "What should people know?", example: "Road closed near the flyover till evening" },
  { id: "place", label: "List my place", prompt: "What's it called, and what do you do?", example: "Hill Beans, a coffee shop with live music on Fridays" },
  { id: "city", label: "Bring Townza to my city", prompt: "Which city, and what's missing there?", example: "Jalpaiguri. No one lists the small events" },
] as const;

export type TipKind = (typeof tipKinds)[number]["id"];

export type CityTip = {
  kind: TipKind;
  what: string;
  where: string;
  when: string;
  contact: string;
};

export function getTipKind(value: unknown): TipKind {
  return tipKinds.find(kind => kind.id === value)?.id ?? "event";
}

function isContact(value: string) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
  return /^\+?[\d\s()-]+$/.test(value) && /^\d{10,13}$/.test(value.replace(/\D/g, ""));
}

export function validateTip(value: unknown): { ok: true; data: CityTip } | { ok: false; error: string } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return { ok: false, error: "Fill in the form and try again." };
  const input = value as Record<string, unknown>;
  const text = (field: string) => typeof input[field] === "string" ? input[field].trim() : "";
  const kind = tipKinds.find(option => option.id === input.kind)?.id;
  const data = { what: text("what"), where: text("where"), when: text("when"), contact: text("contact") };

  if (!kind) return { ok: false, error: "Choose what you're telling us about." };
  if (data.what.length < 5 || data.what.length > 500) return { ok: false, error: "Tell us what it is in 5 to 500 characters." };
  if (kind !== "city" && !data.where) return { ok: false, error: "Add where it is, even roughly." };
  if (data.where.length > 160 || data.when.length > 120) return { ok: false, error: "Keep the place and time short." };
  if (data.contact.length > 160 || !isContact(data.contact)) return { ok: false, error: "Add a phone number or email so we can check the details with you." };
  return { ok: true, data: { kind, ...data } };
}
