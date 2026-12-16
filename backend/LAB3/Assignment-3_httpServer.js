import http from "node:http";
import { pathToFileURL } from "node:url";

const userData = [];

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function sendText(res, statusCode, message) {
  res.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(message);
}

function readJsonBody(req, res, callback) {
  let body = "";
  let tooLarge = false;
  const maxBodySize = 1024 * 1024;

  req.on("data", (chunk) => {
    if (tooLarge) return;

    body += chunk.toString();
    if (Buffer.byteLength(body, "utf8") > maxBodySize) {
      tooLarge = true;
      sendJson(res, 413, { error: "Request body is too large" });
    }
  });

  req.on("end", () => {
    if (tooLarge) return;

    try {
      callback(JSON.parse(body));
    } catch (error) {
      if (error instanceof SyntaxError) {
        sendJson(res, 400, { error: "Request body must contain valid JSON" });
      } else {
        sendJson(res, 500, { error: "Unable to process request" });
      }
    }
  });
}

const server = http.createServer((req, res) => {
  let requestUrl;
  try {
    requestUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  } catch {
    return sendJson(res, 400, { error: "Invalid request URL" });
  }

  const { pathname } = requestUrl;
  const method = req.method;

  if (method === "GET" && pathname === "/msg") {
    return sendText(res, 200, "Hello World Successful\n");
  }

  if (method === "GET" && /^\/users\/[^/]+$/.test(pathname)) {
    const id = pathname.split("/")[2];
    const user = userData.find((item) => String(item.id) === id);
    if (!user) {
      return sendJson(res, 404, { error: "User not found" });
    }
    return sendJson(res, 200, { data: user });
  }

  if (method === "POST" && pathname === "/create") {
    return readJsonBody(req, res, (data) => {
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        return sendJson(res, 400, { error: "Request body must be a JSON object" });
      }

      const { id, name, email } = data;
      if (id === undefined || name === undefined || email === undefined) {
        return sendJson(res, 400, { error: "id, name, and email are required" });
      }

      const validId = (typeof id === "string" && id.trim() !== "")
        || (typeof id === "number" && Number.isFinite(id));
      if (!validId) {
        return sendJson(res, 400, { error: "id must be a non-empty string or finite number" });
      }
      if (typeof name !== "string" || name.trim() === "") {
        return sendJson(res, 400, { error: "name must be a non-empty string" });
      }
      if (typeof email !== "string" || email.trim() === "") {
        return sendJson(res, 400, { error: "email must be a non-empty string" });
      }

      const newUser = { id, name: name.trim(), email: email.trim() };
      userData.push(newUser);
      return sendJson(res, 201, {
        message: "User created successfully",
        data: newUser,
      });
    });
  }

  if (method === "DELETE" && /^\/delete\/[^/]+$/.test(pathname)) {
    const id = pathname.split("/")[2];
    const index = userData.findIndex((item) => String(item.id) === id);
    if (index === -1) {
      return sendJson(res, 404, { error: "User not found" });
    }

    userData.splice(index, 1);
    return sendJson(res, 200, { message: "User deleted successfully" });
  }

  return sendJson(res, 404, { error: "Route not found" });
});

const port = Number(process.env.PORT) || 3000;
const isMain = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Set PORT to an available port.`);
    } else {
      console.error(`Server failed to start: ${error.message}`);
    }
    process.exitCode = 1;
  });

  let shutdownStarted = false;
  const closeServer = (signal) => {
    console.log(`${signal} received. Closing the HTTP server...`);
    server.close((error) => {
      if (error) {
        console.error(`Unable to close the HTTP server: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      console.log("HTTP server closed.");
    });
  };

  const shutdown = (signal) => {
    if (shutdownStarted) return;
    shutdownStarted = true;

    if (server.listening) {
      closeServer(signal);
    } else {
      server.once("listening", () => closeServer(signal));
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  try {
    server.listen(port, "0.0.0.0", () => {
      console.log(`Server running at http://localhost:${port}/`);
    });
  } catch (error) {
    console.error(`Server failed to start: ${error.message}`);
    process.exitCode = 1;
  }
}
