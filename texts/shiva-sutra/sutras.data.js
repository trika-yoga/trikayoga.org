import fs from 'fs'
import { fileURLToPath } from 'url'
import { evaluate, recordTable } from 'mdld-parse'

export default {
    load: async () => {
        const text = fs.readFileSync(fileURLToPath(new URL('./sutra.md', import.meta.url)), 'utf-8')
        const { records } = evaluate({ text })

        return Object.values(records['https://trikayoga.org/texts/shiva-sutra/stanzas']).map(record => recordTable(record)).join('<br/>')
    }
}