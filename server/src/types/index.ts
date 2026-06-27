// Re-export everything from Zod schemas so both client and server can use
// the same type shapes. At runtime only the server path executes.
export type { Prisma } from "@prisma/client";

export interface JwtUserPayload {
  sub: string;
  role: string;
}
