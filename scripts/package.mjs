// Builds a self-contained tutorial package that runs on a machine with only a browser.
//   npm run package  ->  dist/EW-Tutorial/  and  dist/EW-Tutorial.zip
// The app is exported as static files (STATIC_EXPORT=1, see next.config.ts) and shipped with small
// launchers that use what the OS already has: PowerShell on Windows, Python 3 or Perl on macOS/Linux.
import { execSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const NAME = "EW-Tutorial";
const dist = "dist";
const pkg = join(dist, NAME);

execSync("next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1" } });

rmSync(dist, { recursive: true, force: true });
mkdirSync(pkg, { recursive: true });
cpSync("out", join(pkg, "app"), { recursive: true });

const crlf = (s) => s.replace(/\r?\n/g, "\r\n");
for (const [file, windows] of [
  ["Start (Windows).bat", true],
  ["server.ps1", true],
  ["README.txt", true],
  ["start.sh", false],
  ["server.pl", false],
  ["Start (macOS).command", false],
]) {
  const text = readFileSync(join("packaging", file), "utf8");
  writeFileSync(join(pkg, file), windows ? (file === "README.txt" ? "\uFEFF" : "") + crlf(text) : text);
}
for (const f of ["start.sh", "server.pl", "Start (macOS).command"]) chmodSync(join(pkg, f), 0o755);

let zipped = false;
try {
  execSync(`zip -qr -X "${NAME}.zip" "${NAME}"`, { cwd: dist, stdio: "inherit" });
  zipped = true;
} catch {
  try {
    execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${NAME}' -DestinationPath '${NAME}.zip'"`, { cwd: dist, stdio: "inherit" });
    zipped = true;
  } catch {}
}

console.log(`\nPackage folder: ${pkg}`);
console.log(zipped && existsSync(join(dist, `${NAME}.zip`)) ? `Package zip:    ${join(dist, `${NAME}.zip`)}` : "No zip tool found; share the folder as it is.");
