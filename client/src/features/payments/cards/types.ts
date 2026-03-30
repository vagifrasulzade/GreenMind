export type SavedCard = {
  _id: string;
  user: string;
  cardholderName: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateSavedCardInput = {
  cardholderName: string;
  cardNumber: string;
  expMonth: number;
  expYear: number;
  cvv: string;
  /** If true, try to set as default when saving */
  isDefault?: boolean;
};

