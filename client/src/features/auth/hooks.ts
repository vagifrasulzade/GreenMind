import { loginApi, registerApi, logoutApi, meApi } from "./api";

export const useAuthApi = () => ({ loginApi, registerApi, logoutApi, meApi });
