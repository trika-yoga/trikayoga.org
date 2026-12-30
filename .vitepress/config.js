import mdLinks from "markdown-it-external-links";

import mdSup from "markdown-it-sup";
import mdContainer from "markdown-it-container";

import { createWriteStream } from 'node:fs'
import { resolve } from 'node:path'
import { SitemapStream } from 'sitemap'
import { defineConfig } from "vitepress";

const links = []

const meta = {
  title: "Trika yoga",
  description:
    "Open collection of yantras, mantras, sacred texts and hymns of Kashmir Shaivism",
  author: "davay42",
  tags: "trika, yoga, mantra, yantra, tantra, sacred texts, shiva sutra, shiva, shaiva, bhairava, sat cit ananda",
  icon: "img/sadvidya.svg",
  image: 'img/trishula.png',
  site: "trikayoga.org",
  url: "https://trikayoga.org/", //the end slash here is mandatory
  repo: "https://github.com/trika-yoga/trikayoga.org",
  locale: "en",
  color: '#eeee22',
  mediaFolder: 'media_files',
  // add it if you use [umami](https://umami.is/) for stats
  umamiId: "c09fa9c3-0b8e-4cc0-a48c-ff778ca8f00e",
  umamiScript: "https://stat.defucc.me/script.js"
};

function transformHead(meta) {
  return function ({ pageData }) {
    const url = pageData.relativePath.split("index.md")[0];
    let image = meta?.image;
    if (pageData.frontmatter?.cover) {
      let fileName = pageData.frontmatter.cover.replace(/\.[^.]+$/, ".webp");
      image = `${meta.mediaFolder}/${url.split("/").join("-") + fileName}`;
    }
    return [
      process.env.NODE_ENV === "production" && meta.umamiScript && meta.umamiId ? ["script", { async: true, defer: true, "data-website-id": meta.umamiId, src: meta.umamiScript }] : null,
      meta.icon ? ["link", { rel: "icon", type: "image/svg+xml", href: meta.url + meta.icon }] : null,
      meta?.author ? ["meta", { name: "author", content: meta?.author }] : null,
      meta?.tags ? ["meta", { name: "keywords", content: meta?.tags }] : null,
      meta.color ? ["meta", { name: "theme-color", content: meta.color }] : null,
      ["meta", { property: "og:type", content: "website" }],
      meta.site ? ["meta", { property: "og:site", content: meta.site }] : null,
      meta.title ? ["meta", { property: "og:site_name", content: meta.title }] : null,
      ["meta", { property: "og:title", content: `${pageData.title} | ${meta.title}` }],
      ["meta", { property: "og:description", content: pageData.description }],
      meta.url ? ["meta", { property: "og:url", content: meta.url + url }] : null,
      image && ["meta", { property: "og:image", content: meta.url + image }],
      meta.locale ? ["meta", { property: "og:locale", content: meta.locale }] : null,
      meta.title ? ["meta", { name: "twitter:title", content: `${pageData.title} | ${meta.title}` }] : null,
      ["meta", { name: "twitter:description", content: pageData.description }],
      ["meta", { name: "twitter:card", content: "summary_large_image" }],
      meta?.author ? ["meta", { name: "twitter:site", content: `@${meta.author}` }] : null,
      meta?.author ? ["meta", { name: "twitter:creator", content: `@${meta.author}` }] : null,
      image ? ["meta", { name: "twitter:image", content: meta.url + image }] : null,
      ["meta", { name: "apple-mobile-web-app-status-bar-style", content: "white-translucent" }],
      ["meta", { name: "apple-mobile-web-app-capable", content: "yes" }],
      ["meta", { name: "HandheldFriendly", content: "True" }],
      ["meta", { name: "MobileOptimized", content: "320" }]
    ].filter(Boolean);
  };
}

export default defineConfig({
  title: meta.title,
  description: meta.description,
  lang: meta.lang,
  transformHead: transformHead(meta),
  themeConfig: {
    repo: "",
    logo: "/img/sadvidya.svg",
  },
  srcExclude: ['**/*.graph.md'],
  markdown: {
    config: (md) => {
      // md.use(mdClass);
      md.use(mdSup);
      md.use(mdContainer, "stanza", {
        render: function (tokens, idx) {
          var m = tokens[idx].info.trim().match(/^stanza\s+(.*)$/);

          if (tokens[idx].nesting === 1) {
            let text = md.utils.escapeHtml(m?.[1] || "");
            let tag = "";
            if (text)
              tag = `<a href="#s${text}" id="s${text}" class="num" >${text}</a>`;
            // opening tag
            return `<div class="stanza">${tag}
            `;
          } else {
            // closing tag
            return "</div>\n";
          }
        },
      });
      md.use(mdLinks, {
        internalDomains: ["localhost", "trikayoga.org"],
      });
    },
  },
  transformHtml: (_, id, { pageData }) => {
    if (!/[\\/]404\.html$/.test(id))
      links.push({
        // you might need to change this if not using clean urls mode
        url: pageData.relativePath?.replace(/((^|\/)index)?\.md$/, '$2'),
        lastmod: pageData?.lastUpdated,
        changefreq: 'weekly'
      })
  },
  buildEnd: async ({ outDir }) => {
    const sitemap = new SitemapStream({ hostname: meta.url })
    const writeStream = createWriteStream(resolve(outDir, 'sitemap.xml'))
    sitemap.pipe(writeStream)
    links.forEach((link) => sitemap.write(link))
    sitemap.end()
    await new Promise((r) => writeStream.on('finish', r))
  }
})