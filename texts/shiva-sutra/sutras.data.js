import fs from 'fs'
import { fileURLToPath } from 'url'
import { evaluate, recordTable } from 'mdld-parse'

export default {
    load: async () => {
        const text = fs.readFileSync(fileURLToPath(new URL('./sutra.md', import.meta.url)), 'utf-8')
        const { records } = evaluate({ text })

        return recordTable(records['https://trikayoga.org/texts/shiva-sutra/stanzas'])
    }
}