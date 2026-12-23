export const eventSubmissionCategories = [
  "Music", "Nightlife", "Festival", "Sports", "Workshop", "Exhibition",
  "Food and Culture", "Markets", "Community", "College", "Business", "Family", "Other",
] as const;

export type EventSubmissionInput = {
  title: string;
  description: string;
  category: string;
  venue: string;
  address: string;
  startDate: string;
  endDate: string;
  organizer: string;
  priceLabel: string;
  sourceUrl: string;
  ticketUrl: string;
};

type ValidationResult = { ok: true; data: EventSubmissionInput } | { ok: false; error: string };

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateEventSubmission(value: unknown): ValidationResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { ok: false, error: "Enter the event details and try again." };
  }

  const record = value as Record<string, unknown>;
  const fields: (keyof EventSubmissionInput)[] = [
    "title", "description", "category", "venue", "address", "startDate",
    "endDate", "organizer", "priceLabel", "sourceUrl", "ticketUrl",
  ];
  if (fields.some(field => record[field] !== undefined && typeof record[field] !== "string")) {
    return { ok: false, error: "Some event details are invalid. Review the form and try again." };
  }
  const text = (field: keyof EventSubmissionInput) => {
    const input = record[field];
    return typeof input === "string" ? input.trim() : "";
  };
  const data: EventSubmissionInput = {
    title: text("title"),
    description: text("description"),
    category: text("category"),
    venue: text("venue"),
    address: text("address"),
    startDate: text("startDate"),
    endDate: text("endDate"),
    organizer: text("organizer"),
    priceLabel: text("priceLabel"),
    sourceUrl: text("sourceUrl"),
    ticketUrl: text("ticketUrl"),
  };

  if (data.title.length < 3 || data.title.length > 120) return { ok: false, error: "Event title must be between 3 and 120 characters." };
  if (data.description.length < 20 || data.description.length > 2000) return { ok: false, error: "Description must be between 20 and 2,000 characters." };
  if (!eventSubmissionCategories.some(category => category === data.category)) return { ok: false, error: "Choose a valid event category." };
  if (!data.venue || data.venue.length > 120) return { ok: false, error: "Venue is required and must be under 120 characters." };
  if (!data.address || data.address.length > 250) return { ok: false, error: "Address is required and must be under 250 characters." };
  if (!isDate(data.startDate) || !isDate(data.endDate)) return { ok: false, error: "Enter valid event dates." };
  if (data.endDate < data.startDate) return { ok: false, error: "End date must be on or after the start date." };
  if (data.organizer.length > 120 || data.priceLabel.length > 120) return { ok: false, error: "Organiser and price details must be under 120 characters." };
  if (!data.sourceUrl || data.sourceUrl.length > 500 || !isHttpUrl(data.sourceUrl)) return { ok: false, error: "Add a valid event or organiser source URL." };
  if (data.ticketUrl && (data.ticketUrl.length > 500 || !isHttpUrl(data.ticketUrl))) return { ok: false, error: "Ticket URL must be a valid HTTP or HTTPS link." };

  return { ok: true, data };
}
