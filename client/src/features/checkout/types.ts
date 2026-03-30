import type { SavedAddress } from "@/components/sections/address-list";
import type { SavedCard } from "@/features/payments/cards/types";

export type CheckoutStep = 1 | 2 | 3 | 4 | 5;

export type CheckoutContact = {
  fullName: string;
  email: string;
  phone: string;
};

export type CheckoutAddressSelection = {
  shippingAddressId: string | null;
  billingAddressId: string | null;
  billingSameAsShipping: boolean;
};

export type NewCardDraft = {
  cardholderName: string;
  cardNumber: string;
  expMonth: number | null;
  expYear: number | null;
  cvv: string;
  saveCard: boolean;
  /** Only used when `saveCard` is true. */
  setAsDefault?: boolean;
};

export type CheckoutPaymentSelection =
  | { type: "cod" }
  | { type: "saved-card"; cardId: string }
  | { type: "new-card"; draft: NewCardDraft };

export type CheckoutReviewPayload = {
  contact: CheckoutContact;
  shippingAddress: SavedAddress | null;
  billingAddress: SavedAddress | null;
  paymentSelection: CheckoutPaymentSelection;
  /** Snapshot for rendering order summary. */
  cardSnapshot?: SavedCard | null;
};

