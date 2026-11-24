import fs from "fs";
import path from "path";

// Allowlist of pure UI / volatile state names that are not form fields
const UI_ALLOWLIST = new Set([
  "loading",
  "error",
  "errors",
  "seterror",
  "setloading",
  "isopen",
  "showmodal",
  "activestep",
  "search",
  "searchquery",
  "activeadvsearch",
  "advsearchoptions",
  "submitting",
  "saving",
  "filter",
  "activefilter",
  "expanded",
  "selectedtab",
  "tab",
  "mode",
  "activecard"
]);

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

function extractOldFields(content) {
  const fields = new Set();
  const ignored = new Set();

  // 1. Initial formData state keys
  const formDataMatch = content.match(/const\s+(?:\[formData,\s*setFormData\]|formData)\s*=\s*(?:useState\s*\(\s*)?(\{[\s\S]*?\n\s*\})/);
  if (formDataMatch) {
    const rawObj = formDataMatch[1];
    const keyMatches = rawObj.matchAll(/(?:^|\n)\s*([a-zA-Z0-9_]+)\s*:/g);
    for (const m of keyMatches) {
      const k = m[1];
      if (UI_ALLOWLIST.has(k.toLowerCase()) || UI_ALLOWLIST.has(norm(k))) {
        ignored.add(k);
      } else {
        fields.add(norm(k));
      }
    }
  }

  // 2. data-fieldname="x"
  for (const m of content.matchAll(/data-fieldname\s*=\s*["']([^"']+)["']/g)) {
    const k = m[1];
    if (UI_ALLOWLIST.has(k.toLowerCase()) || UI_ALLOWLIST.has(norm(k))) {
      ignored.add(k);
    } else {
      fields.add(norm(k));
    }
  }

  // 3. name="x" inside inputs / selects
  for (const m of content.matchAll(/<(?:input|select|textarea)[^>]*\bname\s*=\s*["']([^"']+)["']/g)) {
    const k = m[1];
    if (UI_ALLOWLIST.has(k.toLowerCase()) || UI_ALLOWLIST.has(norm(k))) {
      ignored.add(k);
    } else {
      fields.add(norm(k));
    }
  }

  // 4. handleChange("x", ...) or setFormData(prev => ({ ...prev, x: ... }))
  for (const m of content.matchAll(/handleChange\s*\(\s*["']([^"']+)["']/g)) {
    const k = m[1];
    if (UI_ALLOWLIST.has(k.toLowerCase()) || UI_ALLOWLIST.has(norm(k))) {
      ignored.add(k);
    } else {
      fields.add(norm(k));
    }
  }

  // 5. getFieldProperty("x", ...)
  for (const m of content.matchAll(/getFieldProperty\s*\(\s*["']([^"']+)["']/g)) {
    const k = m[1];
    if (UI_ALLOWLIST.has(k.toLowerCase()) || UI_ALLOWLIST.has(norm(k))) {
      ignored.add(k);
    } else {
      fields.add(norm(k));
    }
  }

  return { fields, ignored };
}

function extractNewFields(content) {
  const fields = new Set();
  const fixedBlockContent = [];

  // 1. <CField name="x" ...
  for (const m of content.matchAll(/<CField[^>]*\bname\s*=\s*["']([^"']+)["']/g)) {
    fields.add(norm(m[1]));
  }

  // 2. FixedBlock contents
  for (const m of content.matchAll(/<FixedBlock[\s\S]*?<\/FixedBlock>/g)) {
    fixedBlockContent.push(m[0]);
  }

  return { fields, fixedBlockContent };
}

function main() {
  const [,, origPath, convertedPath] = process.argv;
  if (!origPath || !convertedPath) {
    console.error("Usage: node scripts/parityCheck.mjs <original.jsx> <converted.jsx>");
    process.exit(1);
  }

  const origContent = fs.readFileSync(path.resolve(origPath), "utf-8");
  const convertedContent = fs.readFileSync(path.resolve(convertedPath), "utf-8");

  const oldRes = extractOldFields(origContent);
  const newRes = extractNewFields(convertedContent);

  const missing = [];
  for (const f of oldRes.fields) {
    if (!newRes.fields.has(f)) {
      // Check if it's in a fixed block
      let inFixed = false;
      for (const fb of newRes.fixedBlockContent) {
        if (norm(fb).includes(f)) {
          inFixed = true;
          break;
        }
      }
      if (!inFixed) {
        missing.push(f);
      }
    }
  }

  const extra = [];
  for (const f of newRes.fields) {
    if (!oldRes.fields.has(f)) {
      extra.push(f);
    }
  }

  console.log("=== PARITY CHECK REPORT ===");
  console.log(`Original: ${origPath}`);
  console.log(`Converted: ${convertedPath}`);
  console.log(`Total fields found in original: ${oldRes.fields.size}`);
  console.log(`Total fields in <CField>: ${newRes.fields.size}`);
  console.log(`Ignored UI state variables (${oldRes.ignored.size}):`, Array.from(oldRes.ignored).sort().join(", "));
  console.log(`Extra fields declared in <CField> (NEW - OLD):`, extra.length ? extra.join(", ") : "none");

  if (missing.length > 0) {
    console.error(`\n❌ FAILED: Missing fields (OLD - NEW) [${missing.length}]:`);
    console.error(missing.join(", "));
    process.exit(1);
  } else {
    console.log(`\n✅ SUCCESS: No missing fields. Parity confirmed!`);
    process.exit(0);
  }
}

main();
