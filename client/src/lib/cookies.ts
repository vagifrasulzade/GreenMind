import Cookies from "js-cookie";

const TOKEN_KEY = "token";

export const setTokenCookie = (token: string) => Cookies.set(TOKEN_KEY, token);
export const getTokenCookie = () => Cookies.get(TOKEN_KEY) || "";
export const clearTokenCookie = () => Cookies.remove(TOKEN_KEY);
