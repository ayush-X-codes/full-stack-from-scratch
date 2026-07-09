console.log("working...");

import net from "net";
import fs from "fs";
import path from "path";
import { registerUser } from "./controller/regiterController.js";
import { loginUser } from "./controller/loginController.js";

const PORT = process.env.PORT;

// create a TCP connection
const server = net.createServer((c) => {
  c.on("data", (data) => {
    // raw http message
    console.log("coming data is:", data.toString());
    const method = data.toString().split(" ")[0];
    const path = data.toString().split(" ")[1];
    if (method === "POST") {
      const body = extractBody(data);
      runRouter(path, method, body);
      return;
    }
    runRouter(path, method);
  });

  function extractBody(data) {
    console.log("headers DATA is: ", data.toString());
    const bodyStr = data.toString().split("\r\n\r\n")[1];
    const body = JSON.parse(bodyStr.trim());
    console.log("body object is: ", body);
    return body;
  }

  // router handling paths
  async function runRouter(path, method, body) {
    if (path === "/" && method === "GET") {
      c.write(`HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\nHello World`);
      c.end();
    } else if (path === "/register" && method === "POST") {
      await registerUser(body, c);
    } else if (path === "/login" && method === "POST") {
      await loginUser(body, c);
    } else {
      c.write(
        "HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n404 - Page not found",
      );
    }
  }
});

server.listen(3000, "localhost", () => {
  console.log(`server running...`);
});
