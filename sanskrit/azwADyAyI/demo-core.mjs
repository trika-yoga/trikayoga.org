#!/usr/bin/env node
/**
 * Pāṇinian Engine Demo — Structural insights from the merged Triad
 * 
 * Usage: node demo-panini-engine.mjs dhatupatha.md sutras.md ganapatha.md
 */

import { readFileSync } from 'node:fs';
import { parse, merge, Store, DataFactory } from 'mdld-parse';

const df = DataFactory;
const files = process.argv.slice(2);
if (files.length < 3) {
  console.error('Usage: node demo-panini-engine.mjs dhatupatha.md sutras.md ganapatha.md');
  process.exit(1);
}

// ─── Load & Merge ────────────────────────────────────────────────
const docs = files.map(f => parse({ text: readFileSync(f, 'utf-8') }));
const store = new Store(merge(docs).quads);

const NS = {
  td: 'https://trikayoga.org/grammar/DAtupAWa/',
  tga: 'https://trikayoga.org/grammar/azwADyAyI/',
  tg: 'https://trikayoga.org/grammar/',
};

// Helper: get label for an IRI
function label(iri, lang = 'sa-latn') {
  const labels = store.objectsOf(df.namedNode(iri), df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'));
  return labels.find(l => l.language === lang)?.value || iri.split(/[#/]/).pop();
}

// Helper: count subjects matching a type
function countType(typeIri) {
  return store.matchArr(null, df.namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#type'), df.namedNode(typeIri)).length;
}

console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║           PĀṆINIAN ENGINE — STRUCTURAL ANALYSIS          ║');
console.log(`║  ${store.size.toLocaleString()} quads | ${files.join(' + ')}  ║`);
console.log('╚══════════════════════════════════════════════════════════╝\n');

// ═══════════════════════════════════════════════════════════════
// 1. ENTITY CENSUS WITH SEMANTIC PROFILES
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 1. ENTITY CENSUS ━━━\n');

const types = [
  [`${NS.td}DAtu`, 'Verbal Roots'],
  [`${NS.tga}sUtra`, 'Aṣṭādhyāyī Sūtras'],
  [`${NS.td}gaRaList`, 'Gaṇa Word-Classes'],
  [`${NS.td}gaRa`, 'Conjugation Classes'],
  [`${NS.td}arTa`, 'Semantic Glosses'],
  [`${NS.tg}prakAra`, 'Sūtra Types'],
  [`${NS.tg}viSya`, 'Sūtra Topics'],
  [`${NS.td}kAraka`, 'Syntactic Roles'],
];

for (const [iri, desc] of types) {
  const n = countType(iri);
  if (n > 0) console.log(`  ${desc.padEnd(25)} ${String(n).padStart(5)}`);
}
console.log();

// ═══════════════════════════════════════════════════════════════
// 2. GAṆA DISTRIBUTION — How roots cluster across conjugation classes
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 2. CONJUGATION CLASS DISTRIBUTION ━━━\n');

const ganaCounts = new Map();
const TD_GARA = df.namedNode(`${NS.td}gaRa`);
for (const q of store.matchArr(null, TD_GARA, null)) {
  const ganaName = q.object.value.split('/').pop();
  ganaCounts.set(ganaName, (ganaCounts.get(ganaName) || 0) + 1);
}

const sortedGanas = [...ganaCounts.entries()].sort((a, b) => b[1] - a[1]);
const maxBar = 40;
const maxCount = sortedGanas[0]?.[1] || 1;

for (const [gana, count] of sortedGanas) {
  const bar = '█'.repeat(Math.round((count / maxCount) * maxBar));
  console.log(`  ${gana.padEnd(6)} ${String(count).padStart(4)} ${bar}`);
}
console.log();

// ═══════════════════════════════════════════════════════════════
// 3. ARTHA FREQUENCY — Most common semantic domains
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 3. TOP SEMANTIC DOMAINS (by root count) ━━━\n');

const arthaCounts = new Map();
const TD_ARTHA = df.namedNode(`${NS.td}arTa`);
for (const q of store.matchArr(null, TD_ARTHA, null)) {
  const arthaFrag = q.object.value.split('/').pop();
  arthaCounts.set(arthaFrag, (arthaCounts.get(arthaFrag) || 0) + 1);
}

const topArthas = [...arthaCounts.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15);

for (const [artha, count] of topArthas) {
  const iast = label(`${NS.td}arTa/${artha}`, 'sa-iast');
  console.log(`  ${String(count).padStart(3)}×  ${artha.padEnd(30)} (${iast})`);
}
console.log();

// ═══════════════════════════════════════════════════════════════
// 4. SŪTRA TYPE TAXONOMY — What kinds of rules exist
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 4. SŪTRA TYPE TAXONOMY ━━━\n');

const prakaraCounts = new Map();
const TG_PRAKARA = df.namedNode(`${NS.tg}prakAra`);
for (const q of store.matchArr(null, TG_PRAKARA, null)) {
  const pk = q.object.value.split('/').pop();
  prakaraCounts.set(pk, (prakaraCounts.get(pk) || 0) + 1);
}

for (const [pk, count] of [...prakaraCounts.entries()].sort((a, b) => b[1] - a[1])) {
  const pct = ((count / countType(`${NS.tga}sUtra`)) * 100).toFixed(1);
  console.log(`  ${pk.padEnd(15)} ${String(count).padStart(4)} sūtras (${pct}%)`);
}
console.log();

// ═══════════════════════════════════════════════════════════════
// 5. DERIVATIONAL CHAIN — Root → Artha → Gaṇa → Sūtra
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 5. DERIVATIONAL CHAINS (sample roots) ━━━\n');

const sampleRoots = ['BU', 'eDa', 'gam', 'kF', 'dA'];
const TD_UPADESA = df.namedNode(`${NS.td}upadeSa`);
const TD_KRAMA = df.namedNode(`${NS.td}krama`);

for (const rootSlp1 of sampleRoots) {
  const rootIri = `${NS.td}${rootSlp1}`;
  const rootLabel = label(rootIri, 'sa');

  // Get artha
  const arthas = store.objectsOf(df.namedNode(rootIri), TD_ARTHA);
  const arthaStr = arthas.map(a => label(a.value, 'sa-iast')).join(', ') || '?';

  // Get gaṇa
  const ganas = store.objectsOf(df.namedNode(rootIri), TD_GARA);
  const ganaStr = ganas.map(g => g.value.split('/').pop()).join(', ') || '?';

  // Get krama (sūtra reference)
  const kramas = store.objectsOf(df.namedNode(rootIri), TD_KRAMA);
  const kramaStr = kramas.map(k => k.value.split('/').pop()).join(', ') || '?';

  // Get upadeśa
  const upadesas = store.objectsOf(df.namedNode(rootIri), TD_UPADESA);
  const upadesaStr = upadesas.map(u => u.value).join(', ') || rootSlp1;

  console.log(`  ${rootLabel} (${upadesaStr})`);
  console.log(`    artha:  ${arthaStr}`);
  console.log(`    gaṇa:   ${ganaStr}`);
  console.log(`    sūtra:  ${kramaStr}`);
  console.log();
}

// ═══════════════════════════════════════════════════════════════
// 6. GAṆAPĀṬHA CROSS-REFERENCE — Which sūtras define word classes
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 6. GAṆAPĀṬHA ↔ SŪTRA BRIDGE ━━━\n');

const TD_DEFINING = df.namedNode(`${NS.td}definingSUtra`);
const TD_HASMEMBER = df.namedNode(`${NS.td}hasMember`);

const ganaSutraLinks = store.matchArr(null, TD_DEFINING, null);
console.log(`  ${ganaSutraLinks.length} gaṇas linked to defining sūtras\n`);

// Show first 8 with member counts
let shown = 0;
for (const q of ganaSutraLinks) {
  if (shown >= 8) break;
  const ganaIri = q.subject.value;
  const sutraIri = q.object.value;
  const ganaName = label(ganaIri, 'sa-iast');
  const sutraId = sutraIri.split('/').pop();

  // Count members
  const members = store.matchArr(df.namedNode(ganaIri), TD_HASMEMBER, null);

  console.log(`  ${ganaName.padEnd(25)} ← ${sutraId.padEnd(8)} (${members.length} members)`);
  shown++;
}
console.log();

// ═══════════════════════════════════════════════════════════════
// 7. POLYSEMY INDEX — Roots with multiple arthas
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 7. POLYSEMY INDEX (roots with ≥3 meanings) ━━━\n');

const rootArthaMap = new Map();
for (const q of store.matchArr(null, TD_ARTHA, null)) {
  const rootIri = q.subject.value;
  if (!rootArthaMap.has(rootIri)) rootArthaMap.set(rootIri, []);
  rootArthaMap.get(rootIri).push(q.object.value);
}

const polysemous = [...rootArthaMap.entries()]
  .filter(([_, arthas]) => arthas.length >= 3)
  .sort((a, b) => b[1].length - a[1].length)
  .slice(0, 10);

for (const [rootIri, arthas] of polysemous) {
  const rootName = label(rootIri, 'sa');
  const arthaNames = arthas.map(a => label(a, 'sa-iast')).join(', ');
  console.log(`  ${rootName.padEnd(10)} ${arthas.length} meanings: ${arthaNames}`);
}
console.log();

// ═══════════════════════════════════════════════════════════════
// 8. ADHYĀYA HEATMAP — Sūtra density per chapter
// ═══════════════════════════════════════════════════════════════
console.log('━━━ 8. ADHYĀYA SŪTRA DENSITY ━━━\n');

const adhyayaCounts = new Map();
const SUTRA_TYPE = df.namedNode(`${NS.tga}sUtra`);
for (const q of store.matchArr(null, df.namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#type'), SUTRA_TYPE)) {
  const id = q.subject.value.split('/').pop();
  const adhyaya = id.split('.')[0];
  adhyayaCounts.set(adhyaya, (adhyayaCounts.get(adhyaya) || 0) + 1);
}

const adhyayaNames = {
  '1': 'Saṃjñā/Paribhāṣā', '2': 'Samāsa', '3': 'Kṛt/Taddhita',
  '4': 'Strī/Śaiṣika', '5': 'Taddhita', '6': 'Samhitā/Svara',
  '7': 'Svara/Āgama', '8': 'Visarga/Pada'
};

for (const [adh, count] of [...adhyayaCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const name = adhyayaNames[adh] || '';
  const bar = '▓'.repeat(Math.round((count / 800) * 40));
  console.log(`  Adhyāya ${adh} ${name.padEnd(22)} ${String(count).padStart(4)} ${bar}`);
}
console.log();

// ═══════════════════════════════════════════════════════════════
// SUMMARY
// ═══════════════════════════════════════════════════════════════
console.log('━━━ ENGINE CAPABILITIES DEMONSTRATED ━━━\n');
console.log('  ✓ Conjugation class profiling — root distribution across 10 gaṇas');
console.log('  ✓ Semantic field analysis — most productive artha categories');
console.log('  ✓ Rule taxonomy — sūtra classification by prakāra type');
console.log('  ✓ Derivational tracing — root → meaning → class → rule chain');
console.log('  ✓ Lexical-syntactic bridge — gaṇapāṭha ↔ sūtra cross-references');
console.log('  ✓ Polysemy detection — multi-meaning root identification');
console.log('  ✓ Structural heatmap — sūtra density across adhyāyas');
console.log('  ✓ Full triad integration — all queries span 3 documents seamlessly');
console.log();