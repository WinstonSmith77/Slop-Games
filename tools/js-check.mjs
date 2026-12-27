#!/usr/bin/env node
// Finds code that can go: gives the script of every name_.html to the JavaScript language server and lists what it reports.
// It only reads the games. The line numbers are those of the HTML file.
//   node tools/js-check.mjs                 all games
//   node tools/js-check.mjs skat-3d schach  only games whose name contains one of these words
// Needs: npm install -g typescript-language-server typescript@6
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), words = process.argv.slice(2).map(w => w.replace(/_?\.html$/, ""));
const pages = readdirSync(root).filter(f => f.endsWith("_.html") && (!words.length || words.some(w => f.includes(w))));
if (!pages.length) { console.error("No game matches: " + words.join(" ")); process.exit(2); }

const UNUSED = new Set([6133, 6192, 6196, 6198, 6199]), DEAD = new Set([7027, 7028]), OLD = new Set([6385, 6387]); // numbers of TypeScript's messages
const WRONG = new Set([2300, 2304, 2448, 2451, 2552, 2588, 1117]); // unknown names, names used twice, changed constants. Its complaints about types say little in plain JavaScript

// everything around the scripts becomes empty lines, so that the line numbers stay the same; "export" makes top-level names count as unused
function scriptOf(html) {
  let out = "", end = 0; const blank = s => s.replace(/[^\n]/g, " ");
  for (const m of html.matchAll(/(<script(?![^>]*\ssrc\s*=)[^>]*>)([^]*?)<\/script>/gi)) { const a = m.index + m[1].length; out += blank(html.slice(end, a)) + m[2]; end = a + m[2].length; }
  return end ? out + "\nexport {};\n" : "";
}

const dir = realpathSync(mkdtempSync(join(tmpdir(), "js-check-")));
const server = spawn("typescript-language-server", ["--stdio"], { cwd: dir, stdio: ["pipe", "pipe", "ignore"], shell: process.platform === "win32" });
const stop = code => { server.removeAllListeners("exit"); server.kill(); rmSync(dir, { recursive: true, force: true }); process.exit(code); };
const fail = s => { console.error(s); stop(2); };
server.on("error", () => fail("The language server is missing: npm install -g typescript-language-server typescript@6"));
server.on("exit", () => fail("The language server stopped. It needs TypeScript 6: npm install -g typescript-language-server typescript@6"));
process.on("SIGINT", () => stop(130));

let buffer = Buffer.alloc(0), count = 0; const waiting = new Map();
const send = m => { const s = JSON.stringify({ jsonrpc: "2.0", ...m }); server.stdin.write(`Content-Length: ${Buffer.byteLength(s)}\r\n\r\n${s}`); };
const ask = (method, params) => new Promise((ok, no) => { waiting.set(++count, { ok, no }); send({ id: count, method, params }); });
server.stdout.on("data", d => {
  buffer = Buffer.concat([buffer, d]);
  for (let i; (i = buffer.indexOf("\r\n\r\n")) >= 0;) {
    const n = +/Content-Length: (\d+)/i.exec(buffer.subarray(0, i))[1]; if (buffer.length < i + 4 + n) return;
    const m = JSON.parse(buffer.subarray(i + 4, i + 4 + n)); buffer = buffer.subarray(i + 4 + n);
    if (m.method) { if (m.id !== undefined) send({ id: m.id, result: m.method === "workspace/configuration" ? m.params.items.map(() => null) : null }); }
    else if (waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); }
  }
});
const tsserver = async (command, file) => { const r = await ask("workspace/executeCommand", { command: "typescript.tsserverRequest", arguments: [command, { file }] }); if (!Array.isArray(r?.body)) throw new Error(`no answer to ${command}`); return r.body; };

async function check(page) {
  const text = scriptOf(readFileSync(join(root, page), "utf8")), found = { wrong: [], unused: [], dead: [], old: [], maybe: [] }; if (!text) return null;
  const file = join(dir, page.replace(/\.html$/, ".js")), uri = pathToFileURL(file).href, rows = text.split("\n"); writeFileSync(file, text);
  send({ method: "textDocument/didOpen", params: { textDocument: { uri, languageId: "javascript", version: 1, text } } });
  for (const d of await tsserver("syntacticDiagnosticsSync", file)) found.wrong.push([d.start.line, d.text]);
  for (const d of await tsserver("semanticDiagnosticsSync", file)) if (WRONG.has(d.code)) found.wrong.push([d.start.line, d.text]);
  for (const d of await tsserver("suggestionDiagnosticsSync", file)) { const l = UNUSED.has(d.code) ? found.unused : DEAD.has(d.code) ? found.dead : OLD.has(d.code) ? found.old : null; if (l) l.push([d.start.line, d.text]); }
  // entries of top-level objects such as sfx: the minifier keeps them even if nothing uses them.
  // Only objects that are always used as "sfx.name" count. With sfx[name] or list(sfx) nobody can tell which entries are needed.
  const refs = async p => (await ask("textDocument/references", { textDocument: { uri }, position: p, context: { includeDeclaration: false } }) || []).map(q => q.range);
  await Promise.all((await ask("textDocument/documentSymbol", { textDocument: { uri } })).map(async s => {
    const at = s.selectionRange.end; if (s.kind !== 13 && s.kind !== 14 || !/^\s*=\s*\{/.test(rows[at.line].slice(at.character))) return;
    if ((await refs(s.selectionRange.start)).some(q => !/^\s*(\?\.|\.)\s*[\w$]/.test(rows[q.end.line].slice(q.end.character) + (rows[q.end.line + 1] ?? "")))) return;
    const has = (a, p) => (p.line > a.start.line || p.line === a.start.line && p.character >= a.start.character) && (p.line < a.end.line || p.line === a.end.line && p.character <= a.end.character);
    await Promise.all((s.children || []).filter(c => /^[\w$]+$/.test(c.name)).map(async c => { if (!(await refs(c.selectionRange.start)).some(q => !has(c.range, q.start))) found.maybe.push([c.selectionRange.start.line + 1, `${s.name}.${c.name}`]); }));
  }));
  send({ method: "textDocument/didClose", params: { textDocument: { uri } } });
  return found;
}

const timer = setTimeout(() => fail("The language server took longer than two minutes."), 120000); timer.unref();
try {
  writeFileSync(join(dir, "jsconfig.json"), JSON.stringify({ compilerOptions: { checkJs: true, strict: false, target: "esnext", module: "esnext", lib: ["esnext", "dom", "dom.iterable"], types: [] } }));
  await ask("initialize", { processId: process.pid, rootUri: pathToFileURL(dir).href, capabilities: { textDocument: { documentSymbol: { hierarchicalDocumentSymbolSupport: true } } } }); send({ method: "initialized", params: {} });
  const HEAD = { wrong: "Mistakes", unused: "Never used", dead: "Never reached", old: "Outdated browser functions", maybe: "Object entries that nothing uses" }; let bad = 0, total = 0;
  for (const page of pages) {
    const f = await check(page); if (!f) { console.log(`\n${page}: no script`); continue; } const n = Object.values(f).flat().length; total += n; bad += f.wrong.length; console.log(`\n${page}: ${n || "nothing"} found`);
    for (const [k, head] of Object.entries(HEAD)) if (f[k].length) { console.log("  " + head); for (const [line, s] of f[k].sort((a, b) => a[0] - b[0])) console.log(`    ${page}:${line}  ${s}`); }
  }
  console.log(`\n${pages.length} pages, ${total} findings, ${bad} mistakes`); stop(bad ? 1 : 0);
} catch (e) { fail("Check failed: " + e.message); }
