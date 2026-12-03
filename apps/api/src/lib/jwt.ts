import jwt from "jsonwebtoken";
import { createHmac } from "node:crypto";
import { env } from "../config/env.js";

export type TokenPayload = {
  sub: string;
  email: string;
  role: string;
  businessId: string;
  pv?: string;
};

// Impressão digital da password: se a password mudar, os tokens antigos deixam de valer
export function passwordFingerprint(secret: string): string {
  return createHmac("sha256", env.JWT_SECRET).update(secret).digest("hex").slice(0, 24);
}

export function signToken(
  payload: TokenPayload,
  expiresIn: jwt.SignOptions["expiresIn"] = "1d"
): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn
  });
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.sub !== "string" ||
    typeof decoded.email !== "string" ||
    typeof decoded.role !== "string" ||
    typeof decoded.businessId !== "string" ||
    !decoded.sub ||
    !decoded.businessId
  ) {
    throw new Error("Token com dados inválidos.");
  }

  return {
    sub: decoded.sub,
    email: decoded.email,
    role: decoded.role,
    businessId: decoded.businessId,
    pv: typeof decoded.pv === "string" ? decoded.pv : undefined
  };
}