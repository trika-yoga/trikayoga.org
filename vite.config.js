import { defineConfig } from "vite";

import Unocss from 'unocss/vite'
import { transformerDirectives, presetIcons, presetUno, extractorSplit } from 'unocss'
import extractorPug from '@unocss/extractor-pug'

import path from "node:path";
import { fileURLToPath } from "node:url";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default defineConfig({
  server: {
    port: 3333,
  },
  resolve: {
    alias: {
      "#": path.resolve(dirname, ".vitepress/theme/"),
    }
  },
  plugins: [
    Unocss({
      transformers: [
        transformerDirectives(),
      ],
      presets: [
        presetIcons({
          scale: 1.2,
          extraProperties: {
            'vertical-align': 'middle'
          }
        }),
        presetUno(),
      ],
      extractors: [
        extractorSplit,
        extractorPug()
      ]
    }),
    // svgLoader({
    //   svgo: false,
    // }),
  ],
  optimizeDeps: {
    include: ["vue"],
  }
});
