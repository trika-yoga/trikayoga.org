import { computed } from 'vue'

export function cleanLink(url) {
  return (url || '').replace(/\/[^/]*\.(html)$/, '/')
}

function normalize(url) {
  return url + (url.endsWith('/') ? '' : '/')
}

function byOrder(a, b) {
  const oa = a.frontmatter?.order ?? Infinity
  const ob = b.frontmatter?.order ?? Infinity
  return oa - ob
}

export function getPages(routes) {
  const pageList = {}
  for (const route of routes) {
    const folder = normalize(route.url.split('/').slice(0, -2).join('/'))
    ;(pageList[folder] ??= []).push(route)
  }
  for (const folder in pageList) {
    pageList[folder].sort(byOrder)
  }
  return pageList
}

export function getParents(path, routes) {
  path = cleanLink(path)
  const parents = []
  const url = path.split('/').filter(Boolean)
  for (let i = 0; i <= url.length; i++) {
    const link = normalize('/' + url.slice(0, i).join('/'))
    const page = routes.find((r) => cleanLink(r.url) == link)
    if (page) parents.push(page)
  }
  return parents
}

export function getSiblings(path, routes) {
  let prev, next, index, total
  const folder = normalize(path.split('/').slice(0, -2).join('/'))
  const list = getPages(routes)[folder]
  if (list) {
    total = list.length
    index = list.findIndex((page) => cleanLink(page.url) == cleanLink(path))
    if (index >= 0 && index <= list.length) {
      next = list[index + 1]
    }
    if (index > 0) {
      prev = list[index - 1]
    }
  }
  return { next, prev, index, total }
}

export function usePages(route, routes) {
  const pages = computed(() => getPages(routes))
  const children = computed(() => pages.value[cleanLink(route.path)])
  const parents = computed(() => getParents(route.path, routes))
  const siblings = computed(() => getSiblings(route.path, routes))
  return { pages, children, parents, siblings }
}

export function useParents(route, routes) {
  return computed(() => getParents(route.path, routes))
}

export function useSiblings(route, routes) {
  return computed(() => getSiblings(route.path, routes))
}
