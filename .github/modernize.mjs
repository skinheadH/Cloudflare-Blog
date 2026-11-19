import fs from "node:fs";

const path = process.argv[2] || "源码.js";
let source = fs.readFileSync(path, "utf8");
const eol = source.includes("\r\n") ? "\r\n" : "\n";

function apply(before, after) {
  const from = before.replace(/\n/g, eol);
  const to = after.replace(/\n/g, eol);
  if (!source.includes(from)) {
    throw new Error(`Expected source block was not found:\n${before}`);
  }
  source = source.replace(from, to);
}

apply(
  `  const groups = {};
  posts.forEach(p => {
    const ym = (p.date || "").slice(0, 7) || "未注明日期";
    (groups[ym] = groups[ym] || []).push(p);
  });`,
  `  const groups = Object.groupBy(
    posts,
    p => (p.date || "").slice(0, 7) || "未注明日期"
  );`,
);

apply(
  `  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 5000);
`,
  "",
);

apply(
  `      signal: c.signal`,
  `      signal: AbortSignal.timeout(5000)`,
);

apply(
  `    clearTimeout(t);
    return await r.json();
  } catch (e) {
    clearTimeout(t);
    return { success: false, error: e.message };`,
  `    return await r.json();
  } catch (e) {
    return { success: false, error: e.message };`,
);

fs.writeFileSync(path, source);
