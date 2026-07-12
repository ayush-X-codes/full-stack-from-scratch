import crypto from "crypto";

function generateHmac(secret, data) {
  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");

  return signature;
}

export { generateHmac };
