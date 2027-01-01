// Puts the tracker online. Run by setup.bat. Safe to run again after changes.
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const file = n => join(here, n);
const stop = m => { console.error("\nSTOPPED: " + m + "\n"); process.exit(1); };
const CLI = process.env.IPON_CLI || "npx --yes firebase-tools@16";

if (Number(process.versions.node.split(".")[0]) < 22) stop("Your Node.js is too old. Install the LTS version from https://nodejs.org, then run this again.");

// Inputs are checked against strict patterns below before they reach a command.
const run = (args, quiet) => spawnSync(`${CLI} ${args}`, { cwd: here, shell: true, encoding: "utf8", stdio: quiet ? ["ignore", "pipe", "pipe"] : "inherit" });
const json = args => {
  const r = run(args + " --json", true), s = r.stdout || "", i = s.indexOf("{");
  try { return JSON.parse(s.slice(i)); } catch { return { status: "error", error: (r.stderr || s).trim() }; }
};

const saved = existsSync(file("setup-answers.json")) ? JSON.parse(readFileSync(file("setup-answers.json"), "utf8")) : {};
const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = async (q, old, ok, help) => {
  for (;;) {
    const a = (await rl.question(`${q}${old ? ` [press Enter for ${old}]` : ""}: `)).trim().toLowerCase() || old || "";
    if (ok.test(a)) return a;
    console.log("  " + help);
  }
};
console.log("\nIPON SETUP\n");
const project = await ask("Firebase project ID", saved.project, /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/, "Use the project ID from Project settings, for example ipon-a1b2c. It has no spaces.");
const email = await ask("Your Gmail address (the only account that can open your records)", saved.email, /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/, "Enter a full email address, for example name@gmail.com.");
rl.close();
writeFileSync(file("setup-answers.json"), JSON.stringify({ project, email }, null, 2));
writeFileSync(file("firestore.rules"), readFileSync(file("firestore.rules.template"), "utf8").replace("__OWNER_EMAIL__", email));

console.log("\n1 of 3: Signing in to Firebase. A browser window may open.\n");
if (run("login").status !== 0) stop("Sign-in did not finish. Run this again.");

console.log("\n2 of 3: Connecting the website to your project. This can take a minute.\n");
const config = () => json(`apps:sdkconfig WEB --project ${project}`);
let c = config();
if (c.status !== "success" && /no .*apps/i.test(String(c.error))) {
  const made = json(`apps:create WEB ipon --project ${project} --non-interactive`);
  if (made.status !== "success") stop("Could not connect the website: " + made.error);
  c = config();
}
const sdk = c.result && c.result.sdkConfig;
if (!sdk || !sdk.apiKey) stop("Could not read your project. Check the project ID and that you signed in with the account that made it.\nDetails: " + (c.error || "none"));
writeFileSync(file("public/config.js"), "window.IPON_CONFIG = " + JSON.stringify(sdk, null, 2) + ";\n");

console.log("\n3 of 3: Uploading the privacy rules first, then the website.\n");
if (run(`deploy --only firestore:rules --project ${project}`).status !== 0) stop("The privacy rules did not upload, so the website was not uploaded either. Check that you created the Firestore database (step 3 in the guide).");
if (run(`deploy --only hosting --project ${project}`).status !== 0) stop("The website did not upload. Read the message above, then run this again.");
console.log(`\nDONE. Open https://${project}.web.app and sign in as ${email}.\n`);
