import crypto from "node:crypto";

export function createDeviceSignature(payload: string, secret: string) {
  const digest = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `sha256=${digest}`;
}

export function verifyDeviceSignature(payload: string, headerValue: string | null, secret: string) {
  if (!headerValue) {
    return false;
  }

  const expected = createDeviceSignature(payload, secret);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(headerValue));
}