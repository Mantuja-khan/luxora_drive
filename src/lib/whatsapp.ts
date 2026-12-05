/**
 * Centralized WhatsApp link & message builder for Luxora Drive concierge (+91 99532 55154).
 */
export const LUXORA_WHATSAPP_NUMBER = "919953255154";

export function buildWhatsAppUrl(message: string): string {
  const cleanMsg = (message || "Hi Luxora Drive, I need details about renting a car in Dubai.").trim();
  return `https://wa.me/${LUXORA_WHATSAPP_NUMBER}?text=${encodeURIComponent(cleanMsg)}`;
}

export interface CarWhatsAppOptions {
  carName: string;
  category?: string;
  dailyRateText?: string;
  monthlyRateText?: string;
  planText?: string;
  isFlashDeal?: boolean;
}

export function buildCarDetailsWhatsAppUrl({
  carName,
  category,
  dailyRateText,
  monthlyRateText,
  planText,
  isFlashDeal,
}: CarWhatsAppOptions): string {
  const parts: string[] = [
    `Hi Luxora Drive, I want full details and booking availability for the *${carName}*`,
  ];
  if (category) {
    parts.push(`(${category})`);
  }
  if (isFlashDeal) {
    parts.push("on Flash Deal");
  }
  const rateNotes: string[] = [];
  if (planText) rateNotes.push(planText);
  if (dailyRateText) rateNotes.push(`Daily: ${dailyRateText}`);
  if (monthlyRateText) rateNotes.push(`Monthly: ${monthlyRateText}`);
  if (rateNotes.length > 0) {
    parts.push(`— ${rateNotes.join(" | ")}`);
  }
  parts.push(". Please share complete car details!");
  return buildWhatsAppUrl(parts.join(" ").replace(/\s+\./g, "."));
}
