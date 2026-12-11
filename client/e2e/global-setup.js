import { chromium } from "@playwright/test";
import fs from "fs";
import https from "http";

// Bypass rate limiter by calling the API directly and capturing the session cookie
export default async function globalSetup() {
  // Use node http to login and grab the Set-Cookie header
  const cookie = await new Promise((resolve, reject) => {
    const body = JSON.stringify({ email: "pw@flashera.test", password: "PW_test_123!" });
    const req = https.request({
      hostname: "localhost",
      port: 5000,
      path: "/api/auth/login",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
    }, (res) => {
      const setCookie = res.headers["set-cookie"];
      if (!setCookie) { reject(new Error("No Set-Cookie header. Status: " + res.statusCode)); return; }
      // Consume body
      res.resume();
      res.on("end", () => resolve(setCookie[0].split(";")[0])); // e.g. "connect.sid=s%3A..."
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });

  console.log("API login cookie:", cookie.slice(0, 30) + "...");

  const [name, value] = cookie.split("=");
  const state = {
    cookies: [{
      name: name.trim(),
      value: value.trim(),
      domain: "localhost",
      path: "/",
      expires: Math.floor(Date.now() / 1000) + 86400,
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    }],
    origins: [],
  };

  fs.mkdirSync("e2e/__screenshots__/phase-u1", { recursive: true });
  fs.writeFileSync("e2e/auth.json", JSON.stringify(state, null, 2));
  console.log("Auth saved to e2e/auth.json");
}
