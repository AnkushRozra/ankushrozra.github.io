// Refreshes content/downloads.json from ClickHouse's public copy of the PyPI
// download log (the data behind clickpy.clickhouse.com). No key needed.
// If the service is down or answers oddly, the saved numbers stay as they are.
import { readFileSync, writeFileSync } from "node:fs";
import { packages } from "../content/packages.mjs";

const FILE = new URL("../content/downloads.json", import.meta.url);
let old = { total: {} };
try { old = JSON.parse(readFileSync(FILE, "utf8")); } catch {}

const list = packages.map((p) => `'${p.id}'`).join(",");
async function query(sql) {
  const res = await fetch("https://sql-clickhouse.clickhouse.com/?user=demo", {
    method: "POST", body: `${sql} FORMAT JSONCompact`, signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()).data;
}

try {
  const totals = await query(`SELECT project, sum(count) FROM pypi.pypi_downloads WHERE project IN (${list}) GROUP BY project`);
  const total = Object.fromEntries(totals.map(([k, v]) => [k, Number(v)]));
  for (const { id } of packages) {
    if (!Number.isInteger(total[id]) || total[id] < (old.total[id] ?? 0)) throw new Error(`unexpected count for ${id}: ${total[id]}`);
  }
  const sorted = Object.fromEntries(packages.map((p) => [p.id, total[p.id]]));
  writeFileSync(FILE, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), total: sorted }, null, 2) + "\n");
  console.log("Updated:", Object.values(sorted).reduce((a, b) => a + b, 0), "downloads");
} catch (e) {
  console.log(`Kept the saved numbers (${e.message}).`);
}
