import { generateHmac } from "./sign.js";
import dotenv from "dotenv";
dotenv.config();

const jwt = { sign: sign };

function sign(payload, secret) {
  const obj1 = { alg: "HS256", typ: "JWT" };

  const obj1_String = JSON.stringify(obj1);

  const base64UrlStringObj1 = Buffer.from(obj1_String, "utf8").toString(
    "base64url",
  );
  const obj2 = payload;

  const obj2_String = JSON.stringify(obj2);

  const base64UrlStringObj2 = Buffer.from(obj2_String, "utf8").toString(
    "base64url",
  );

  const data = base64UrlStringObj1 + "." + base64UrlStringObj2;

  const sign_token = generateHmac(secret, data);

  const final_token =
    base64UrlStringObj1 + "." + base64UrlStringObj2 + "." + sign_token;

  return final_token;
}

export default jwt;
