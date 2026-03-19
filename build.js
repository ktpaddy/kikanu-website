#!/usr/bin/env node
/**
 * ================================================================
 *  KIKANU GROUP — CMS BUILD SCRIPT
 *  build.js  (run at project root)
 *
 *  What it does:
 *    1. Reads all JSON files from _data/ (written by Decap CMS)
 *    2. Finds every <!-- CMS:key --> marker in each HTML file
 *    3. Replaces the content between markers with the CMS value
 *    4. Writes the updated HTML back to disk
 *
 *  Netlify runs this automatically on every CMS save via:
 *    Build command: node build.js
 *    Publish directory: . (the root folder)
 *
 *  You can also run it manually: node build.js
 * ================================================================
 */

const fs   = require('fs');
const path = require('path');

// ── CONFIG ──────────────────────────────────────────────────────
const DATA_DIR  = path.join(__dirname, '_data');
const PAGES_DIR = __dirname;   // HTML files sit at the root

const PAGE_DATA_MAP = {
  'index.html':              ['homepage/hero', 'homepage/about', 'homepage/vision', 'homepage/contact', 'settings/contact', 'settings/seo'],
  'capital.html':            ['capital/hero', 'capital/services', 'capital/founder', 'settings/contact'],
  'advocates.html':          ['advocates/hero', 'advocates/practice', 'advocates/articles', 'settings/contact'],
  'agro-farms.html':         ['agro/hero', 'agro/products', 'agro/estates', 'agro/sustainability', 'settings/contact'],
  'real-estate.html':        ['realestate/hero', 'realestate/developments', 'realestate/gallery', 'settings/contact'],
  'foundation.html':         ['foundation/hero', 'foundation/pillars', 'foundation/impact', 'foundation/stories', 'foundation/grants', 'settings/contact'],
  'meridian-logistics.html': ['meridian/hero', 'meridian/services', 'meridian/routes', 'meridian/sustainability', 'settings/contact'],
};

// ── LOAD ALL DATA FILES ─────────────────────────────────────────
function loadData(keys) {
  const data = {};
  keys.forEach(key => {
    const file = path.join(DATA_DIR, key + '.json');
    if (fs.existsSync(file)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        // Merge with dot-notation key prefix, e.g. "homepage/hero" → "homepage.hero.*"
        const prefix = key.replace('/', '.');
        flattenInto(data, parsed, prefix);
      } catch (e) {
        console.warn(`  ⚠  Could not parse ${file}: ${e.message}`);
      }
    }
  });
  return data;
}

// Flatten nested object into dot-notation keys
function flattenInto(target, obj, prefix) {
  if (typeof obj !== 'object' || obj === null) {
    target[prefix] = obj;
    return;
  }
  if (Array.isArray(obj)) {
    target[prefix] = obj;   // keep arrays as-is for template rendering
    return;
  }
  Object.keys(obj).forEach(k => {
    flattenInto(target, obj[k], prefix + '.' + k);
  });
}

// ── INJECT INTO HTML ────────────────────────────────────────────
// Markers look like:
//   <!-- CMS:homepage.hero.headline_1 -->Building tomorrow's<!-- /CMS -->
// The build script replaces the content between the tags.
function inject(html, data) {
  return html.replace(
    /<!-- CMS:([\w.]+) -->([\s\S]*?)<!-- \/CMS -->/g,
    function (match, key, _existing) {
      if (key in data) {
        const val = data[key];
        // Arrays: render as a repeated HTML block using a template comment
        if (Array.isArray(val)) return match; // skip — arrays handled separately
        return `<!-- CMS:${key} -->${escapeForHtml(String(val))}<!-- /CMS -->`;
      }
      return match; // key not in data — leave unchanged
    }
  );
}

function escapeForHtml(str) {
  // Only escape characters that would break HTML attribute values or text nodes
  // We intentionally do NOT escape < > because CMS values may include simple tags
  return str.replace(/&/g, '&amp;');
}

// ── MAIN ────────────────────────────────────────────────────────
function build() {
  console.log('\n🔨 Kikanu CMS Build — ' + new Date().toISOString());

  // Check if _data directory exists at all
  if (!fs.existsSync(DATA_DIR)) {
    console.log('  ℹ  No _data/ directory found — nothing to inject yet.');
    console.log('     (This is normal on first deploy before the CMS has been used.)');
    return;
  }

  let totalPages = 0;
  let totalKeys  = 0;

  Object.entries(PAGE_DATA_MAP).forEach(([page, dataKeys]) => {
    const pagePath = path.join(PAGES_DIR, page);
    if (!fs.existsSync(pagePath)) {
      console.log(`  ⚠  ${page} not found — skipping`);
      return;
    }

    const data = loadData(dataKeys);
    let   html = fs.readFileSync(pagePath, 'utf8');
    const before = html;
    html = inject(html, data);

    const changed = (html !== before);
    fs.writeFileSync(pagePath, html, 'utf8');

    const count = Object.keys(data).length;
    totalKeys  += count;
    totalPages += 1;
    console.log(`  ${changed ? '✅' : '—'} ${page} (${count} data keys available)`);
  });

  console.log(`\n  Done. ${totalPages} pages processed, ${totalKeys} total data keys.\n`);
}

build();
