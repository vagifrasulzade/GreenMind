/** Fired when the server cart payload changes so the header badge can stay in sync. */
export const CART_UPDATED_EVENT = "greenmind-cart-updated";

export function dispatchCartUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
}
