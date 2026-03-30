import axios from "axios";
import { getBackendApiBase } from "@/lib/server-api-base";

/** Direct calls to Express; must match `app.use("/api", routes)` (see getBackendApiBase). */
export const api = axios.create({
  baseURL: getBackendApiBase(),
  withCredentials: true,
});
