#!/usr/bin/env node
/**
 * Generate karakas.md — the six Pāṇinian kāraka entities
 * 
 * Usage: node generate-karakas.mjs > karakas.md
 * Requires: mdld-parse, @indic-transliteration/sanscript
 */

import { generate, DataFactory } from 'mdld-parse';
import Sanscript from '@indic-transliteration/sanscript';

const NS = {
    td: 'https://trikayoga.org/grammar/DAtupAWa/',
    tga: 'https://trikayoga.org/grammar/azwADyAyI/',
};
const df = DataFactory;

// ─── The Six Kārakas ────────────────────────────────────────────
const KARAKAS = [
    {
        slp1: 'kartf',
        en: 'independent agent; the one who independently initiates the action',
        sutra: '1.4.54',
    },
    {
        slp1: 'karma',
        en: 'that which the agent most desires to reach through the action',
        sutra: '1.4.49',
    },
    {
        slp1: 'karaRa',
        en: 'the most effective means or instrument of the action',
        sutra: '1.4.42',
    },
    {
        slp1: 'sampradAna',
        en: 'the recipient whom the agent wishes to please through transfer',
        sutra: '1.4.32',
    },
    {
        slp1: 'apAdAna',
        en: 'the fixed point from which separation or departure occurs',
        sutra: '1.4.24',
    },
    {
        slp1: 'aDikaraRa',
        en: 'the locus or substratum wherein the action resides',
        sutra: '1.4.45',
    },
];

// ─── Transliteration ────────────────────────────────────────────
function slp1ToIast(s) {
    try { return Sanscript.t(s, 'slp1', 'iast'); } catch { return s; }
}
function slp1ToDeva(s) {
    try { return Sanscript.t(s, 'slp1', 'devanagari'); } catch { return s; }
}

// ─── Build Quads ────────────────────────────────────────────────
const quads = [];

for (const k of KARAKAS) {
    const iri = `${NS.td}kAraka/${k.slp1}`;
    const iast = slp1ToIast(k.slp1);
    const deva = slp1ToDeva(k.slp1);
    const sutraIri = `${NS.tga}${k.sutra}`;

    // rdf:type
    quads.push(df.quad(
        df.namedNode(iri),
        df.namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#type'),
        df.namedNode(`${NS.td}kAraka`)
    ));

    // rdfs:label @sa-Latn (SLP1)
    quads.push(df.quad(
        df.namedNode(iri),
        df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'),
        df.literal(k.slp1, 'sa-Latn')
    ));

    // rdfs:label @sa-IAST
    if (iast && iast !== k.slp1) {
        quads.push(df.quad(
            df.namedNode(iri),
            df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'),
            df.literal(iast, 'sa-IAST')
        ));
    }

    // rdfs:label @sa (Devanagari)
    if (deva) {
        quads.push(df.quad(
            df.namedNode(iri),
            df.namedNode('http://www.w3.org/2000/01/rdf-schema#label'),
            df.literal(deva, 'sa')
        ));
    }

    quads.push(df.quad(
        df.namedNode(iri),
        df.namedNode('http://www.w3.org/2000/01/rdf-schema#comment'),
        df.literal(k.en, 'en')
    ));

    quads.push(df.quad(
        df.namedNode(iri),
        df.namedNode(`${NS.tga}sutra`),
        df.namedNode(sutraIri)
    ));
}

// ─── Generate ───────────────────────────────────────────────────
const { text } = generate({
    quads,
    context: {
        td: NS.td,
        tga: NS.tga,
    },
});

process.stdout.write(text);
console.error(`✅ Generated ${quads.length} quads for 6 kārakas`);