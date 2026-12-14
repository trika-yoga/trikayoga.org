#!/usr/bin/env node
/**
 * Zero-dependency Dhātupāṭha TSV/CSV → MD-LD converter
 * 
 * Usage: node convert-dhatu.mjs dhatupatha.csv > dhatupatha.md
 * Requires: mdld-parse (npm install mdld-parse)
 */

import { readFileSync } from 'node:fs';
import { generate, DataFactory } from 'mdld-parse';

// ─── Configuration ───────────────────────────────────────────────
const BASE = 'https://trikayoga.org/';
const NS = {
    ty: `${BASE}`,
    tg: `${BASE}grammar/`,
    td: `${BASE}grammar/DAtupAWa/`,
};

const SLP1_DIACRITICS = /[~\\^]/g;
const df = DataFactory;

class QuadStore {
    constructor() { this.quads = []; }

    add(s, p, o) {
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
        this.quads.push(df.quad(
            df.namedNode(s),
            df.namedNode(p),
            df.literal(String(value), lang)
        ));
        return this;
    }
}

// ─── Core Logic ──────────────────────────────────────────────────
function cleanSlp1(raw) {
    return raw.replace(SLP1_DIACRITICS, '');
}

function parseDhatuFile(text) {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];

    // Auto-detect delimiter: if header contains tabs, use tab; otherwise comma
    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    console.error(`Detected delimiter: ${delimiter === '\t' ? 'TAB (TSV)' : 'COMMA (CSV)'}`);

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim() || line.trim().startsWith('#')) continue;

        const parts = line.split(delimiter);
        if (parts.length < 3) continue;

        const code = parts[0].trim();
        const dhatu = parts[1].trim();
        // Rejoin remaining parts in case artha contained the delimiter
        const artha = parts.slice(2).join(delimiter).trim();

        // Skip placeholder/empty rows
        if (!code || !dhatu || code === '-' || dhatu === '-') continue;

        rows.push({ code, dhatu, artha });
    }
    return rows;
}

function buildQuads(rows) {
    const store = new QuadStore();
    const iriTracker = new Map();

    // Document-level declarations
    store.add(`${NS.ty}`, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://www.w3.org/ns/prov#Entity');
    store.add(`${NS.tg}DAtupAWa`, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://www.w3.org/ns/prov#Entity');
    store.addLang(`${NS.tg}DAtupAWa`, 'http://www.w3.org/2000/01/rdf-schema#label', 'Dhātupāṭha', 'sa-Latn');

    const ganaNames = {
        '01': 'BvAdi', '02': 'AdAdi', '03': 'JuhotyAdi', '04': 'DivAdi',
        '05': 'SvAdi', '06': 'TudAdi', '07': 'RuDAdivf', '08': 'TanAdi',
        '09': 'KrIAdi', '10': 'CurAdi'
    };

    for (const [num, name] of Object.entries(ganaNames)) {
        const gIri = `${NS.td}gaRa/${num}`;
        store.add(gIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tg}gaRa`);
        store.addLang(gIri, 'http://www.w3.org/2000/01/rdf-schema#label', name, 'sa-Latn');
    }

    for (const row of rows) {
        const gana = row.code.substring(0, 2);
        const cleaned = cleanSlp1(row.dhatu);

        let dhatuIri;
        if (!iriTracker.has(cleaned)) {
            dhatuIri = `${NS.td}${cleaned}`;
            iriTracker.set(cleaned, dhatuIri);
        } else {
            dhatuIri = `${NS.td}${cleaned}#gaRa/${gana}`;
        }

        store.add(dhatuIri, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', `${NS.tg}DAtu`);
        store.addLang(dhatuIri, 'http://www.w3.org/2000/01/rdf-schema#label', cleaned, 'sa-Latn');
        store.addLang(dhatuIri, `${NS.tg}upadeSa`, row.dhatu, 'sa-Latn');
        store.addLang(dhatuIri, `${NS.tg}krama`, row.code, 'sa-Latn');
        store.addLang(dhatuIri, `${NS.tg}arTa`, row.artha, 'sa-Latn');
        store.add(dhatuIri, `${NS.tg}gaRa`, `${NS.td}gaRa/${gana}`);
    }

    return store.quads;
}

// ─── Main ────────────────────────────────────────────────────────
const filePath = process.argv[2];
if (!filePath) {
    console.error('Usage: node convert-dhatu.mjs <dhatupatha.csv>');
    process.exit(1);
}

const rawText = readFileSync(filePath, 'utf-8');
const rows = parseDhatuFile(rawText);
console.error(`✅ Parsed ${rows.length} dhātus from ${filePath}`);

if (rows.length === 0) {
    console.error('❌ No valid rows found. Check file encoding and delimiter.');
    process.exit(1);
}

const quads = buildQuads(rows);
console.error(`🔨 Built ${quads.length} quads`);

const { text } = generate({
    quads,
    context: {
        ty: NS.ty,
        tg: NS.tg,
        td: NS.td,
        prov: 'http://www.w3.org/ns/prov#',
        rdf: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
        rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
    },
    primarySubject: `${NS.tg}DAtupAWa`,
});

process.stdout.write(text);
console.error(`📝 Generated ${text.length} chars of MD-LD`);