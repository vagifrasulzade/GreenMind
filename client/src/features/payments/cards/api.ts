import { api } from "@/lib/axios";
import type { CreateSavedCardInput, SavedCard } from "./types";

export const getCardsApi = async (): Promise<SavedCard[]> => (await api.get("/payments/cards")).data;

export const createCardApi = async (payload: CreateSavedCardInput): Promise<SavedCard> =>
  (await api.post("/payments/cards", payload)).data;

export const deleteCardApi = async (cardId: string): Promise<{ deletedCardId: string }> =>
  (await api.delete(`/payments/cards/${cardId}`)).data;

export const setDefaultCardApi = async (cardId: string): Promise<SavedCard> =>
  (await api.patch(`/payments/cards/${cardId}/default`)).data;

