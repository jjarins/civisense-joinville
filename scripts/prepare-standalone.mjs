import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const standaloneRoot = resolve(root, ".next", "standalone");

if (!existsSync(standaloneRoot)) {
  throw new Error("O diretório standalone não foi gerado pelo Next.js.");
}

const staticSource = resolve(root, ".next", "static");
const staticTarget = resolve(standaloneRoot, ".next", "static");
mkdirSync(resolve(standaloneRoot, ".next"), { recursive: true });
cpSync(staticSource, staticTarget, { recursive: true, force: true });

const publicSource = resolve(root, "public");
if (existsSync(publicSource)) {
  cpSync(publicSource, resolve(standaloneRoot, "public"), {
    recursive: true,
    force: true,
  });
}

console.log("Artefato standalone preparado com arquivos estáticos.");
