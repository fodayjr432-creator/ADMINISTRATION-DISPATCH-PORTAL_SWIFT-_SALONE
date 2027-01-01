import { spawn } from "node:child_process";
import { platform } from "node:os";

console.log("Starting Swift Salone Administration & Dispatch Portal...\n");
console.log("Starting Next.js development server...\n");

const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev"],
  { stdio: ["inherit", "pipe", "pipe"], cwd: process.cwd(), env: process.env }
);

let opened = false;
let ready = false;

function openBrowser(url) {
  if (opened) return;
  opened = true;
  const os = platform();
  const command =
    os === "darwin" ? "open" : os === "win32" ? "explorer.exe" : "xdg-open";
  const opener = spawn(command, [url], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  opener.on("error", (error) => {
    console.error("Could not open the development site automatically:", error.message);
  });
  opener.unref();
}

function handleLine(line) {
  process.stdout.write(line + "\n");
  if (!ready && /Local:\s*(http:\/\/[^\s]+)/i.test(line)) {
    ready = true;
    const url = line.match(/Local:\s*(http:\/\/[^\s]+)/i)[1];
    console.log("\nDevelopment server is ready.\n");
    console.log("Opening the application in your default browser...\n");
    openBrowser(url);
  }
  if (/Port .* is in use/i.test(line) || /EADDRINUSE/i.test(line)) {
    console.error("\nPort is already in use. Stop the existing server or free port 3000.\n");
  }
}

let buffer = "";
child.stdout.on("data", (chunk) => {
  buffer += chunk.toString();
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop();
  for (const l of lines) handleLine(l);
});
child.stderr.on("data", (chunk) => {
  process.stderr.write(chunk);
});

child.on("exit", (code) => {
  if (buffer) handleLine(buffer);
  process.exit(code ?? 0);
});

process.on("SIGINT", () => {
  child.kill("SIGINT");
});
process.on("SIGTERM", () => {
  child.kill("SIGTERM");
});
