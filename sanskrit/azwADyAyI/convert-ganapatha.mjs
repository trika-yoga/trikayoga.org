#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { generate, DataFactory, Store } from 'mdld-parse';
import Sanscript from '@indic-transliteration/sanscript';

const NS = {
  ty: 'https://trikayoga.org/',
  tg: 'https://trikayoga.org/grammar/',
  td: 'https://trikayoga.org/grammar/DAtupAWa/',
  tga: 'https://trikayoga.org/grammar/azwADyAyI/',
};

const RDFS_LABEL = 'http://www.w3.org/2000/01/rdf-schema#label';
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const XSD_INTEGER = DataFactory.namedNode('http://www.w3.org/2001/XMLSchema#integer');
const df = DataFactory;

const jsonPath = process.argv[2];
if (!jsonPath) { console.error('Usage: node convert-ganapatha.mjs <ganapath.json>'); process.exit(1); }

const ganas = JSON.parse(readFileSync(jsonPath, 'utf-8')).data;
console.error(`Loaded ${ganas.length} gaṇas`);

const store = new Store();

// Document-level
let q;
q = df.quad(df.namedNode(NS.ty), df.namedNode(RDF_TYPE), df.namedNode('http://www.w3.org/ns/prov#Entity'));
if (!store.has(q)) store.add(q);
q = df.quad(df.namedNode(`${NS.tg}gaNapAWa`), df.namedNode(RDF_TYPE), df.namedNode('http://www.w3.org/ns/prov#Entity'));
if (!store.has(q)) store.add(q);
q = df.quad(df.namedNode(`${NS.tg}gaNapAWa`), df.namedNode(RDFS_LABEL), df.literal('Gaṇapāṭha', 'sa-Latn'));
if (!store.has(q)) store.add(q);

let totalMembers = 0, totalVarttikas = 0;

for (const g of ganas) {
  if (!g.name || !g.ind) continue;

  const slp1 = Sanscript.t(g.name, 'devanagari', 'slp1');
  const iast = Sanscript.t(slp1, 'slp1', 'iast');
  const frag = slp1.replace(/[^A-Za-z0-9_]/g, '_');
  const iri = `${NS.td}gaRaList/${frag}`;

  // rdf:type
  q = df.quad(df.namedNode(iri), df.namedNode(RDF_TYPE), df.namedNode(`${NS.td}gaRaList`));
  if (!store.has(q)) store.add(q);

  // labels
  for (const [val, lang] of [[g.name, 'sa'], [slp1, 'sa-Latn'], [iast, 'sa-IAST']]) {
    if (!val) continue;
    q = df.quad(df.namedNode(iri), df.namedNode(RDFS_LABEL), df.literal(val, lang));
    if (!store.has(q)) store.add(q);
  }

  // index
  q = df.quad(df.namedNode(iri), df.namedNode(`${NS.td}gaRaSaNKyA`), df.literal(String(g.ind), XSD_INTEGER));
  if (!store.has(q)) store.add(q);

  // defining sūtra
  if (g.sutra) {
    q = df.quad(df.namedNode(iri), df.namedNode(`${NS.td}definingSUtra`), df.namedNode(`${NS.tga}${g.sutra}`));
    if (!store.has(q)) store.add(q);
  }

  // type
  if (g.type) {
    q = df.quad(df.namedNode(iri), df.namedNode(`${NS.td}gaRaType`), df.literal(g.type, 'sa-Latn'));
    if (!store.has(q)) store.add(q);
  }

  // standalone vārttika
  if (g.vartika && g.vartika.trim()) {
    q = df.quad(df.namedNode(iri), df.namedNode(`${NS.td}vArttika`), df.literal(g.vartika.trim(), 'sa'));
    if (!store.has(q)) store.add(q);
    totalVarttikas++;
  }

  // parse words
  const varttikas = [];
  let cleaned = (g.words || '').replace(/<<([^>]+)>>/g, (_, t) => { varttikas.push(t.trim()); return ''; });
  cleaned = cleaned.replace(/<i>[^<]*<\/i>/g, '');
  const members = cleaned.split('।').map(t => t.replace(/॥$/, '').trim()).filter(Boolean);

  // inline vārttikas
  for (const vt of varttikas) {
    q = df.quad(df.namedNode(iri), df.namedNode(`${NS.td}vArttika`), df.literal(vt, 'sa'));
    if (!store.has(q)) store.add(q);
    totalVarttikas++;
  }

  // members
  for (let i = 0; i < members.length; i++) {
    const mSlp1 = Sanscript.t(members[i], 'devanagari', 'slp1');
    const mFrag = mSlp1.replace(/[^A-Za-z0-9_]/g, '_');
    const mIri = `${NS.td}gaRa/${mFrag}`;

    // hasMember
    q = df.quad(df.namedNode(iri), df.namedNode(`${NS.td}hasMember`), df.namedNode(mIri));
    if (!store.has(q)) store.add(q);

    // member type
    q = df.quad(df.namedNode(mIri), df.namedNode(RDF_TYPE), df.namedNode(`${NS.td}gaRa`));
    if (!store.has(q)) store.add(q);

    // member labels
    for (const [val, lang] of [[members[i], 'sa'], [mSlp1, 'sa-Latn']]) {
      if (!val) continue;
      q = df.quad(df.namedNode(mIri), df.namedNode(RDFS_LABEL), df.literal(val, lang));
      if (!store.has(q)) store.add(q);
    }

    // member index
    q = df.quad(df.namedNode(mIri), df.namedNode(`${NS.td}memberIndex`), df.literal(String(i + 1), XSD_INTEGER));
    if (!store.has(q)) store.add(q);

    // memberOf backlink
    q = df.quad(df.namedNode(mIri), df.namedNode(`${NS.td}memberOf`), df.namedNode(iri));
    if (!store.has(q)) store.add(q);

    totalMembers++;
  }
}

console.error(`Built ${store.size} quads | ${ganas.length} gaṇas | ${totalMembers} members | ${totalVarttikas} vārttikas`);

const { text } = generate({
  quads: [...store],
  context: { ty: NS.ty, tg: NS.tg, td: NS.td, tga: NS.tga },
  primarySubject: `${NS.tg}gaNapAWa`,
  lang: 'sa',
});

process.stdout.write(text);
console.error(`📝 Generated ${text.length} chars`);