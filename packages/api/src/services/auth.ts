import jwt from "jsonwebtoken";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

// In a real bank, these would be in a secure vault
const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", {
  namedCurve: "P-521",
});

export function signAccessToken(payload: any) {
  return jwt.sign(payload, privateKey, {
    algorithm: "ES512",
    expiresIn: "2h",
    issuer: "Space X. KB Private Bank",
  });
}

export function verifyToken(token: string) {
  return jwt.verify(token, publicKey, {
    algorithms: ["ES512"],
  });
}
