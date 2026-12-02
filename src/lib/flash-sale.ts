export interface FlashSaleTimingLike {
  active?: boolean;
  endsAt?: string | Date | null;
}

/**
 * Returns true if the flash sale flag is active AND has not passed its expiry timestamp (`endsAt`).
 */
export function isFlashDealActiveNow(
  flashSale?: FlashSaleTimingLike | null,
  nowMs: number = Date.now()
): boolean {
  if (!flashSale?.active) return false;
  if (flashSale.endsAt) {
    const endMs = new Date(flashSale.endsAt).getTime();
    if (Number.isFinite(endMs) && endMs <= nowMs) {
      return false;
    }
  }
  return true;
}

/**
 * Returns remaining whole seconds until `endsAt`, or `null` if no valid expiry timestamp exists.
 */
export function getFlashRemainingSeconds(
  endsAt?: string | Date | null,
  nowMs: number = Date.now()
): number | null {
  if (!endsAt) return null;
  const endMs = new Date(endsAt).getTime();
  if (!Number.isFinite(endMs)) return null;
  return Math.max(0, Math.floor((endMs - nowMs) / 1000));
}

/**
 * Formats seconds cleanly in total hours (`XXh : XXm : XXs`), e.g. `47h : 59m : 12s`.
 */
export function formatFlashHoursTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${h.toString().padStart(2, "0")}h : ${m.toString().padStart(2, "0")}m : ${s.toString().padStart(2, "0")}s`;
}
