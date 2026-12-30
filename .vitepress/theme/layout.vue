<script setup>
import { nextTick } from 'vue'
import { useData, useRoute } from 'vitepress'
import TopBar from './components/top-bar.vue'
import NavBar from './components/nav/bar.vue'
import PageParents from './components/page/parents.vue'
import PageList from './components/page/list.vue'
import PageSiblings from './components/page/siblings.vue'
import PageFooter from './components/page/footer.vue'

const { site, frontmatter } = useData();

const route = useRoute();

function scrollToHash() {
  nextTick(() => {
    let block = document.getElementById(route.hash?.slice(1))
    block?.scrollIntoView()
  })
}
</script>


<template lang="pug">
.page 
  .header
    top-bar
    nav-bar


  transition(name="fade" mode="out-in" @after-enter="scrollToHash()")
    .content(:key="route?.path")
      header.mb-8
        page-parents
        h1.text-4xl.font-bold.mb-8.text-center {{ frontmatter?.title }}
        .max-w-xl.mx-auto.sans.font-bold.mb-4.text-center {{ frontmatter?.sans }}
        .max-w-xl.mx-auto.text-2xl.mb-4.text-center {{ frontmatter?.trans }}
        .max-w-xl.mx-auto.text-xl.text-center {{ frontmatter?.description }}
      page-list(v-if="frontmatter?.list")
      content
      
  page-siblings(:key="route?.path")
  page-footer
</template>



<style scoped>
.page {
  @apply text-center;
}

.header {
  @apply bg-light-100 dark-bg-dark-600 pt-8 pb-4 mb-12 shadow-xl;
}

.content {
  @apply px-3 sm:px-4 pb-16;
}
</style>