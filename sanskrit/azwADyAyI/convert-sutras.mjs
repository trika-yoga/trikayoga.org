#!/usr/bin/env node
/**
 * Convert sutraBasics.json → sutras.md (MD-LD)
 * All linkable fields become IRI object relations under tg: namespace.
 * 
 * Usage: node convert-sutras.mjs sutraBasics.json > sutras.md
 * Requires: mdld-parse, @indic-transliteration/sanscript
 */

import { readFileSync } from 'node:fs';
import { generate, DataFactory } from 'mdld-parse';
import Sanscript from '@indic-transliteration/sanscript';

// ─── Namespace Configuration ────────────────────────────────────
const NS = {
  tg: 'https://trikayoga.org/grammar/',
  tga: 'https://trikayoga.org/grammar/azwADyAyI/',
};
const df = DataFactory;

// ─── Transliteration Helpers ────────────────────────────────────
function devaToSlp1(deva) {
  if (!deva) return '';
  try { return Sanscript.t(deva, 'devanagari', 'slp1'); } catch { return deva; }
}

function devaToIast(deva) {
  if (!deva) return '';
  try { return Sanscript.t(deva, 'devanagari', 'iast'); } catch { return deva; }
}

function slp1ToIast(slp1) {
  if (!slp1) return '';
  try { return Sanscript.t(slp1, 'slp1', 'iast'); } catch { return slp1; }
}

// ─── Safe IRI Fragment Builder ──────────────────────────────────
function safeFragment(slp1) {
  // Remove characters unsafe in IRI fragments, keep ASCII alphanumeric + underscore
  return slp1.replace(/[^A-Za-z0-9_]/g, '_');
}

// ─── Quad Builder ───────────────────────────────────────────────
class QuadStore {
  constructor() { this.quads = []; this.seen = new Set(); }

  add(s, p, o) {
    const key = `${s}|${p}|${typeof o === 'string' ? o : o.value}`;
    if (this.seen.has(key)) return this;
    this.seen.add(key);
    this.quads.push(df.quad(
      df.namedNode(s),
      df.namedNode(p),
      typeof o === 'string' && o.startsWith('http') ? df.namedNode(o) :
        typeof o === 'object' && o.value !== undefined ? o :
          df.literal(String(o))
    ));
    return this;
  }

  addLang(s, p, value, lang) {
    if (!value) return this;
    const key = `${s}|${p}|${value}|${lang}`;
    if (this.seen.has(key)) return this;
    this.seen.add(key);
    this.quads.push(df.quad(
      df.namedNode(s),
      df.namedNode(p),
      df.literal(String(value), lang)
    ));
    return this;
  }
}

// ─── Main Conversion ────────────────────────────────────────────
const jsonPath = process.argv[2];
if (!jsonPath) {
  console.error('Usage: node convert-sutras.mjs <sutraBasics.json>');
  process.exit(1);
}

const raw = JSON.parse(readFileSync(jsonPath, 'utf-8'));
const sutras = raw.sutraDetails || raw;
console.error(`Loaded ${sutras.length} sūtras from ${jsonPath}`);

const store = new QuadStore();

// Track unique prakāra and viṣaya entities for deduplication
const prakaraEntities = new Map(); // slp1 → iri
const visayaEntities = new Map();  // slp1 → iri

for (const s of sutras) {
  const id = s.id;
  if (!id) continue;

  const sutraIri = `${NS.tga}${id}`;
  const sutraText = s['सूत्रम्'] || '';
  const sutraSlp1 = devaToSlp1(sutraText);
  const sutraIast = devaToIast(sutraText);

  // ── Core identity ──
  store.add(sutraIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tga}sUtra`);
  store.addLang(sutraIri, 'http://www.w3.org/2000/01/rdf-schema#label', sutraText, 'sa');
  store.addLang(sutraIri, 'http://www.w3.org/2000/01/rdf-schema#label', sutraSlp1, 'sa-Latn');
  store.addLang(sutraIri, 'http://www.w3.org/2000/01/rdf-schema#label', sutraIast, 'sa-IAST');

  // ── Prakāra (type/category) as IRI link ──
  const prakaraDeva = s['प्रकारः'];
  if (prakaraDeva && prakaraDeva.trim()) {
    const prakaraSlp1 = devaToSlp1(prakaraDeva);
    const prakaraFrag = safeFragment(prakaraSlp1);
    const prakaraIri = `${NS.tg}prakAra/${prakaraFrag}`;

    store.add(sutraIri, `${NS.tg}prakAra`, prakaraIri);

    // Declare prakāra entity once
    if (!prakaraEntities.has(prakaraFrag)) {
      prakaraEntities.set(prakaraFrag, prakaraIri);
      store.add(prakaraIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tg}prakAra`);
      store.addLang(prakaraIri, 'http://www.w3.org/2000/01/rdf-schema#label', prakaraDeva, 'sa');
      store.addLang(prakaraIri, 'http://www.w3.org/2000/01/rdf-schema#label', prakaraSlp1, 'sa-Latn');
      store.addLang(prakaraIri, 'http://www.w3.org/2000/01/rdf-schema#label', slp1ToIast(prakaraSlp1), 'sa-IAST');
    }
  }

  // ── Viṣaya (topics) as IRI links ──
  const visayas = s['विषयाः'] || [];
  for (const visayaDeva of visayas) {
    if (!visayaDeva || !visayaDeva.trim()) continue;
    const visayaSlp1 = devaToSlp1(visayaDeva);
    const visayaFrag = safeFragment(visayaSlp1);
    const visayaIri = `${NS.tg}viSya/${visayaFrag}`;

    store.add(sutraIri, `${NS.tg}viSya`, visayaIri);

    // Declare viṣaya entity once
    if (!visayaEntities.has(visayaFrag)) {
      visayaEntities.set(visayaFrag, visayaIri);
      store.add(visayaIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tg}viSya`);
      store.addLang(visayaIri, 'http://www.w3.org/2000/01/rdf-schema#label', visayaDeva, 'sa');
      store.addLang(visayaIri, 'http://www.w3.org/2000/01/rdf-schema#label', visayaSlp1, 'sa-Latn');
      store.addLang(visayaIri, 'http://www.w3.org/2000/01/rdf-schema#label', slp1ToIast(visayaSlp1), 'sa-IAST');
    }
  }

  // ── Next / Previous as IRI links ──
  if (s.Next) {
    store.add(sutraIri, `${NS.tga}next`, `${NS.tga}${s.Next}`);
  }
  if (s.Previous) {
    store.add(sutraIri, `${NS.tga}prev`, `${NS.tga}${s.Previous}`);
  }

  // ── Kauḍī krama (integer literal) ──
  const kaomudiKrama = s['कौमुदीक्रमसङ्ख्या'];
  if (kaomudiKrama !== '' && kaomudiKrama != null) {
    store.add(sutraIri, `${NS.tg}kOmuDIkrama`, df.literal(String(kaomudiKrama), df.namedNode('http://www.w3.org/2001/XMLSchema#integer')));
  }

  // ── Laghu-Kauḍī krama (integer literal) ──
  const laghuKrama = s['लघुसिद्धान्तकौमुदीक्रमसङ्ख्या'];
  if (laghuKrama !== '' && laghuKrama != null) {
    store.add(sutraIri, `${NS.tg}laghukOmuDIkrama`, df.literal(String(laghuKrama), df.namedNode('http://www.w3.org/2001/XMLSchema#integer')));
  }

  // ── Laghu-Kauḍī viṣaya (literal — section heading, not a reusable entity) ──
  const laghuVisaya = s['लघुकौमुदीविषयः'];
  if (laghuVisaya && laghuVisaya.trim()) {
    store.addLang(sutraIri, `${NS.tg}laghukOmuDIviSya`, laghuVisaya, 'sa');
  }
}

console.error(`Built ${store.quads.length} quads`);
console.error(`  Unique prakāra entities: ${prakaraEntities.size}`);
console.error(`  Unique viṣaya entities: ${visayaEntities.size}`);

// ─── Generate MD-LD ─────────────────────────────────────────────
const { text } = generate({
  quads: store.quads,
  context: {
    tg: NS.tg,
    tga: NS.tga,
  },
  primarySubject: `${NS.tga}1.1.1`,
  lang: 'sa'
});

process.stdout.write(text);
console.error(`📝 Generated ${text.length} chars of sutras.md`);