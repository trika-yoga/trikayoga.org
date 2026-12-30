import fs from 'fs'
import Sanscript from '@indic-transliteration/sanscript'

const input = fs.readFileSync('sutra.md', 'utf-8')
const lines = input.split('\n')
const output = lines.map(line => {
    if (line.includes('tt:transcription')) {
        return line.replace('tt:transcription @sa-Latn', 'tt:iast') + '\n`' + Sanscript.t(line.split('`')[1], 'iast', 'slp1') + '` {tt:slp1}'
    }
    return line
})
fs.writeFileSync('sutra-two-transcriptions.md', output.join('\n'))
