// Classify an offer's deadline from explicit terms. The caller supplies the run instant.
const datePattern = /^\d{4}-\d{2}-\d{2}$/u;
const instantPattern = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/u;

function validDate(value) {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function instant(value) {
  const match = typeof value === "string" && instantPattern.exec(value);
  return match && validDate(match[1]) ? Date.parse(value) : NaN;
}

export function expiryStatus(terms, asOf) {
  const now = instant(asOf);
  if (!Number.isFinite(now)) throw new TypeError("asOf requires an ISO timestamp with offset");
  if (terms?.kind === "through-date" && validDate(terms.date) && terms.timeZone) {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: terms.timeZone, year: "numeric", month: "2-digit", day: "2-digit",
      });
      const parts = Object.fromEntries(formatter.formatToParts(now).map(p => [p.type, p.value]));
      const localDate = [parts.year.padStart(4, "0"), parts.month, parts.day].join("-");
      return localDate > terms.date ? "expired" : "within-window";
    } catch (error) {
      if (error instanceof RangeError) return "review";
      throw error;
    }
  }
  if (terms?.kind === "instant" && typeof terms.inclusive === "boolean") {
    const end = instant(terms.at);
    if (Number.isFinite(end)) {
      return (terms.inclusive ? now > end : now >= end) ? "expired" : "within-window";
    }
  }
  return "review";
}

export function eligibleForTrash({ promotionOnly, keepReason, offers }) {
  return promotionOnly === true && keepReason === false &&
    Array.isArray(offers) && offers.length > 0 && offers.every(status => status === "expired");
}
