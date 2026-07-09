import crypto from "crypto";

async function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");

    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);

      const hashedPassword = `${salt}:${derivedKey.toString("hex")}`;
      console.log("hashedPassword is: ", hashedPassword)
      resolve(hashedPassword);
    });
  });
}

async function verifyPassword(password, storedPassword) {
  return new Promise((resolve, reject) => {
    console.log("password and stored password are: ", password, storedPassword)
    const [salt, originalHash] = storedPassword.split(":");
    console.log("salt and originalHast are: ", salt, originalHash)

    const originalHashBuffer = Buffer.from(originalHash, "hex");

    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);

      const match = crypto.timingSafeEqual(originalHashBuffer, derivedKey);
      resolve(match);
    });
  });
}

export { hashPassword, verifyPassword }