import fs from "fs/promises";
import { verifyPassword } from "../utils/hashing.js";
import { fileURLToPath } from "url";
import path from "path";
import { existsSync } from "fs";

const file = "data/register.json";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, "..", file);

async function loginUser(body, c) {
  try {
    const name = body.name;
    const email = body.email;
    const password = body.password;

    console.log("name is: ", name);
    console.log("email is: ", email);
    console.log("password is: ", password);

    if (!name || !email || !password) {
      c.write(
        `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "All fileds are required" })}`,
      );
      c.end();
      return;
    }

    if (name.length < 3) {
      c.write(
        `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "Name must be at lest greater than 3 characters" })}`,
      );
      c.end();
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(email)) {
      res.status(400).json();
      c.write(
        `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "Please enter a valid email" })}`,
      );
      c.end();
      return;
    }

    if (password < 8) {
      c.write(
        `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "Password must be at least 8 characters" })}`,
      );
      c.end();
      return;
    }

    const registers = await fs.readFile(filePath, "utf8");
    const usersData = JSON.parse(registers);

    console.log("user data is: ", usersData)

    let hashPassword;

    usersData.forEach((user) => {
      if (user.email !== email) {
        console.log("if statememt runs of userData array")
        c.write(
          `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "User not registered." })}`,
        );
        c.end();
        return;
      } else if (user.email === email) {
        hashPassword = user.password;
      }
    });

    console.log("hash Password is: ", hashPassword);

    const passwordDecrypted = await verifyPassword(password, hashPassword);
    console.log("decrypted password is: ", passwordDecrypted);

    if (!passwordDecrypted) {
      console.log("if condition for password match")
      c.write(
        `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "Please enter a valid password" })}`,
      );
      c.end();
    }

    c.write(
      `HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ message: "User loggined Successfully" })}`,
    );
    c.end();
  } catch (error) {
    console.error("User Registration Failed: ", error);
  }
}

export { loginUser };
