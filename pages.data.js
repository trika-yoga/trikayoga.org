import { createContentLoader } from 'vitepress'

export default createContentLoader('./**/*/*.md', {
  globOptions: {
    ignore: ['**/*.graph.md']
  }
})