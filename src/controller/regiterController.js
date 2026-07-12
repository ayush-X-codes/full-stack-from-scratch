import fs from "fs/promises";
import { hashPassword } from "../utils/hashing.js";
import { fileURLToPath } from "url";
import path from "path";
import { existsSync } from "fs";

const file = "data/register.json";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, "..", file);

async function registerUser(body, c) {
  try {
    const name = body.name;
    const email = body.email;
    const password = body.password;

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

    usersData.forEach((user) => {
      if (user.password === password) {
        c.write(
          `HTTP/1.1 400 bad request\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ error: "User already registered." })}`,
        );
        c.end();
        return;
      }
    });

    const hashPasswordUser = await hashPassword(password);

    const userInfo = {
      name: name,
      email: email,
      password: hashPasswordUser,
    };

    let userDataArr;

    if (existsSync(filePath)) {
      const rawUserData = await fs.readFile(filePath, "utf8");
      userDataArr = JSON.parse(rawUserData);
    }

    userDataArr.push(userInfo);

    await fs.writeFile(filePath, JSON.stringify(userDataArr), "utf8");

    c.write(
      `HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n ${JSON.stringify({ message: "User Registered Successfully" })}`,
    );
    c.end();
  } catch (error) {
    console.error("User Registration Failed", error);
  }
}

export { registerUser };
