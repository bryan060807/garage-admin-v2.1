import { cp, mkdir, rm } from "node:fs/promises";

await rm(".open-next", { recursive: true, force: true });
await mkdir(".open-next/assets", { recursive: true });
await cp("out", ".open-next/assets", { recursive: true });
await cp("static-worker.js", ".open-next/worker.js");

console.log("Static Sites bundle created in .open-next");
