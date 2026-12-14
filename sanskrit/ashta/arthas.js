#!/usr/bin/env node
/**
 * Extract unique arTa entities from dhatupatha.md and scaffold arthas.md
 * 
 * Usage: node extract-arthas.mjs dhatupatha.md > arthas.md
 * Requires: mdld-parse, @indic-transliteration/sanscript
 */

import { readFileSync } from 'node:fs';
import { parse, generate, DataFactory } from 'mdld-parse';
import Sanscript from '@indic-transliteration/sanscript';

// ─── Configuration ───────────────────────────────────────────────
const NS = {
  tg: 'https://trikayoga.org/grammar/',
};
const ARTHA_PREFIX = `${NS.tg}arTa/`;
const df = DataFactory;

// ─── Transliteration ────────────────────────────────────────────
function slp1ToIast(slp1) {
  try { return Sanscript.t(slp1, 'slp1', 'iast'); }
  catch { return slp1; }
}

function slp1ToDevanagari(slp1) {
  try { return Sanscript.t(slp1, 'slp1', 'devanagari'); }
  catch { return slp1; }
}

// ─── Main ────────────────────────────────────────────────────────
const mdPath = process.argv[2];
if (!mdPath) {
  console.error('Usage: node extract-arthas.mjs <dhatupatha.md>');
  process.exit(1);
}

const text = readFileSync(mdPath, 'utf-8');
const { quads } = parse({ text });

console.error(`Parsed ${quads.length} quads from ${mdPath}`);

// ── Collect unique artha IRIs and their SLP1 labels ──
const arthaMap = new Map(); // iri → slp1 value

for (const q of quads) {
  const pred = q.predicate.value;
  const obj = q.object;
  
  // Match tg:arTa object links (the +tg:arTa/X pattern produces named nodes)
  if (pred === `${NS.tg}arTa` && obj.termType === 'NamedNode' && obj.value.startsWith(ARTHA_PREFIX)) {
    const iri = obj.value;
    if (!arthaMap.has(iri)) {
      // The fragment after arTa/ IS the SLP1 form
      const slp1 = iri.slice(ARTHA_PREFIX.length);
      arthaMap.set(iri, slp1);
    }
  }
}

console.error(`Found ${arthaMap.size} unique artha entities`);

if (arthaMap.size === 0) {
  console.error('❌ No arTa links found. Check that dhatupatha.md uses {+tg:arTa/X ?tg:arTa} syntax.');
  process.exit(1);
}

// ── Build quads for arthas.md ──
const arthaQuads = [];

// Document-level prefix declaration
// (generate() will emit [tg] <...> automatically from context)

for (const [iri, slp1] of [...arthaMap.entries()].sort((a, b) => a[1].localeCompare(b[1]))) {
  const iast = slp1ToIast(slp1);
  const deva = slp1ToDevanagari(slp1);

  // rdf:type
  arthaQuads.push(df.quad(
    df.namedNode(iri),
    df.namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#type'),
    df.namedNode(`${NS.tg}arTa`)
  ));

  // rdfs:label @sa-Latn (SLP1 — primary, matches IRI fragment)
  arthaQuads.push(df.quad(
    df.namedNode(iri),
    df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'),
    df.literal(slp1, 'sa-Latn')
  ));

  // rdfs:label @sa-IAST
  if (iast && iast !== slp1) {
    arthaQuads.push(df.quad(
      df.namedNode(iri),
      df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'),
      df.literal(iast, 'sa-IAST')
    ));
  }

  // rdfs:label @sa (Devanagari)
  if (deva) {
    arthaQuads.push(df.quad(
      df.namedNode(iri),
      df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'),
      df.literal(deva, 'sa')
    ));
  }

  // skos:definition @en — placeholder for manual authoring
  arthaQuads.push(df.quad(
    df.namedNode(iri),
    df.namedNode('http://www.w3.org/2004/02/skos/core#definition'),
    df.literal('', 'en')
  ));
}

console.error(`Built ${arthaQuads.length} quads for arthas.md`);

// ── Generate canonical MD-LD ──
const { text: output } = generate({
  quads: arthaQuads,
  context: {
    tg: NS.tg,
    rdf: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
    rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
    skos: 'http://www.w3.org/2004/02/skos/core#',
  },
});

process.stdout.write(output);
console.error(`📝 Generated ${output.length} chars of arthas.md`);