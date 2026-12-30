import fs from 'fs'
import { fileURLToPath } from 'url'
import { evaluate, recordTable } from 'mdld-parse'

const filePath = './sutra.graph.md'

export default {
    watch: [filePath],
    load: () => {
        const text = fs.readFileSync(fileURLToPath(new URL(filePath, import.meta.url)), 'utf-8')
        const { records } = evaluate({ text })

        return records
    }
}