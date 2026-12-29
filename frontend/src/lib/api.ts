
const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

export const API_BASE_URL = `${API_ORIGIN}/api`;
