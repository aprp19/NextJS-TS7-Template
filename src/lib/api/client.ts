import axios from "axios";

import { clientEnv } from "@/lib/env/client";

export const apiClient = axios.create({
  baseURL: clientEnv.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});
