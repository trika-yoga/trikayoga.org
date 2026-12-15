#!/usr/bin/env node
/**
 * Generate index.md from ashtadhyayi metadata JSON
 * 
 * Usage: node generate-index.mjs metadata.json > index.md
 * Requires: mdld-parse, @indic-transliteration/sanscript
 */

import { readFileSync } from 'node:fs';
import { generate, DataFactory } from 'mdld-parse';
import Sanscript from '@indic-transliteration/sanscript';

const NS = {
    ty: 'https://trikayoga.org/',
    tg: 'https://trikayoga.org/grammar/',
    tga: 'https://trikayoga.org/grammar/ashtadhyayi/',
};
const df = DataFactory;

// ─── Transliteration ────────────────────────────────────────────
function devaToSlp1(d) { try { return Sanscript.t(d, 'devanagari', 'slp1'); } catch { return d; } }
function devaToIast(d) { try { return Sanscript.t(d, 'devanagari', 'iast'); } catch { return d; } }
function slp1ToIast(s) { try { return Sanscript.t(s, 'slp1', 'iast'); } catch { return s; } }

// ─── Quad Builder ───────────────────────────────────────────────
class Store {
    constructor() { this.quads = []; this.seen = new Set(); }
    add(s, p, o) {
        const k = `${s}|${p}|${o.value || o}`;
        if (this.seen.has(k)) return this;
        this.seen.add(k);
        this.quads.push(df.quad(
            df.namedNode(s), df.namedNode(p),
            typeof o === 'string' && o.startsWith('http') ? df.namedNode(o) :
                typeof o === 'object' && o.value !== undefined ? o :
                    df.literal(String(o))
        ));
        return this;
    }
    addLang(s, p, v, lang) {
        if (!v) return this;
        const k = `${s}|${p}|${v}|${lang}`;
        if (this.seen.has(k)) return this;
        this.seen.add(k);
        this.quads.push(df.quad(df.namedNode(s), df.namedNode(p), df.literal(String(v), lang)));
        return this;
    }
}

// ─── Main ───────────────────────────────────────────────────────
const jsonPath = process.argv[2];
if (!jsonPath) { console.error('Usage: node generate-index.mjs <metadata.json>'); process.exit(1); }

const meta = JSON.parse(readFileSync(jsonPath, 'utf-8'));
const store = new Store();

// ── Ashtadhyayi entity ──
store.add(`${NS.tga}`, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://www.w3.org/ns/prov#Entity');
store.addLang(`${NS.tga}`, 'http://www.w3.org/2000/01/rdf-schema#label', 'अष्टाध्यायी', 'sa');
store.addLang(`${NS.tga}`, 'http://www.w3.org/2000/01/rdf-schema#label', 'azwADyAyI', 'sa-Latn');
store.addLang(`${NS.tga}`, 'http://www.w3.org/2000/01/rdf-schema#label', 'aṣṭādhyāyī', 'sa-IAST');

// Canonical source
if (meta.canonical_location) {
    store.add(`${NS.tga}`, 'http://www.w3.org/ns/prov#wasDerivedFrom', meta.canonical_location);
}

// ── Adhyāya/Pāda structure ──
const sutraCounts = meta.ashtadhyayi?.sutraCount || {};
let totalSutras = 0;

for (const [pada, count] of Object.entries(sutraCounts).sort()) {
    totalSutras += count;
    const padaIri = `${NS.tga}${pada}`;

    store.add(padaIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tga}pAda`);
    store.addLang(padaIri, 'http://www.w3.org/2000/01/rdf-schema#label', pada, 'sa-Latn');
    store.add(padaIri, `${NS.tga}sUtraSaNKyA`, df.literal(String(count), df.namedNode('http://www.w3.org/2001/XMLSchema#integer')));
    store.add(padaIri, `${NS.tga}aDyAya`, `${NS.tga}${pada.split('.')[0]}`);
    store.add(`${NS.tga}`, `${NS.tga}hasPada`, padaIri);
}

// Total sūtra count on the main entity
store.add(`${NS.tga}`, `${NS.tga}totalSUtraSaNKyA`, df.literal(String(totalSutras), df.namedNode('http://www.w3.org/2001/XMLSchema#integer')));

// ── Commentarial lineage ──
const commentaries = [
    'kashika', 'padamanjari', 'nyasa', 'mahabhashyam',
    'siddhantakaumudi', 'balamanorama', 'tattvabodhini',
    'laghusiddhantakaumudi', 'satishabodha'
];

for (const key of commentaries) {
    const entry = meta[key];
    if (!entry?.name) continue;

    const deva = entry.name;
    const slp1 = devaToSlp1(deva);
    const iast = devaToIast(deva);
    const commentaryIri = `${NS.tg}commentary/${slp1}`;

    store.add(commentaryIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tg}commentary`);
    store.addLang(commentaryIri, 'http://www.w3.org/2000/01/rdf-schema#label', deva, 'sa');
    store.addLang(commentaryIri, 'http://www.w3.org/2000/01/rdf-schema#label', slp1, 'sa-Latn');
    store.addLang(commentaryIri, 'http://www.w3.org/2000/01/rdf-schema#label', iast, 'sa-IAST');
    store.add(`${NS.tga}`, `${NS.tg}hasCommentary`, commentaryIri);
}

// ── Sub-document links ──
const subDocs = [
    { file: 'aksharasamamnaya.md', label: 'akzarasamAmnAya', en: 'ordered list of phonemes' },
    { file: 'dhatupatha.md', label: 'DAtupAWa', en: 'list of roots' },
    { file: 'sutras.md', label: 'sUtrARi', en: 'original sūtras and additional orderings' },
    { file: 'pratyahara.md', label: 'pratyAhAra', en: 'phoneme groupings via ordered list slicing' },
    { file: 'karakas.md', label: 'kArakARi', en: 'positions of the agent' },
];

for (const doc of subDocs) {
    const docIri = `${NS.tga}${doc.label}`;
    store.add(docIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tg}document`);
    store.addLang(docIri, 'http://www.w3.org/2000/01/rdf-schema#label', doc.label, 'sa-Latn');
    store.addLang(docIri, 'http://www.w3.org/2000/01/rdf-schema#label', slp1ToIast(doc.label), 'sa-IAST');
    store.addLang(docIri, 'http://www.w3.org/2000/01/rdf-schema#label', doc.en, 'en');
    store.add(docIri, `${NS.tga}file`, doc.file);
    store.add(`${NS.tga}`, `${NS.tga}hasDocument`, docIri);
}

console.error(`Built ${store.quads.length} quads (${Object.keys(sutraCounts).length} pādas, ${commentaries.filter(k => meta[k]?.name).length} commentaries, ${subDocs.length} documents)`);

// ─── Generate ───────────────────────────────────────────────────
const { text } = generate({
    quads: store.quads,
    context: {
        ty: NS.ty,
        tg: NS.tg,
        tga: NS.tga,
    },
    primarySubject: `${NS.tga}`,
});

process.stdout.write(text);
console.error(`📝 Generated ${text.length} chars of index.md`);