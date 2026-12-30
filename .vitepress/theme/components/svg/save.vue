<template lang="pug">
.snapshot
  button.save-btn(@click="saveSVG(svg)" title="save svg")
    svg(viewBox="0 0 32 32" width="1.2em" height="1.2em" style="vertical-align:middle")
      path(fill="currentColor" d="m11.5 6l-.313.406L10 8H3v18h26V8h-7l-1.188-1.594L20.5 6zm1 2h7l1.188 1.594L21 10h6v14H5V10h6l.313-.406zM8 11c-.55 0-1 .45-1 1s.45 1 1 1s1-.45 1-1s-.45-1-1-1m8 0c-3.3 0-6 2.7-6 6s2.7 6 6 6s6-2.7 6-6s-2.7-6-6-6m0 2c2.223 0 4 1.777 4 4s-1.777 4-4 4s-4-1.777-4-4s1.777-4 4-4")
  a(ref="anchor",target="_blank",:download="download.file",:href="download.url", v-if="download.url")
</template>

<script setup>
import { reactive, toRaw, ref } from 'vue'
const props = defineProps({
  svg: String,
  file: {
    type: String,
  }
});

const anchor = ref('')

const download = reactive({
  file: props.file || props.svg,
  url: ''
})

function saveSVG(pic) {
  var svg = document.getElementById(pic);
  if (!svg) return
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svg);
  source = '<?xml version="1.0" standalone="no"?>\r\n' + source;
  var url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  download.url = url
  download.file = toRaw(props.file || props.svg)

  setTimeout(() => {
    anchor.value.click()
  }, 100);
}

</script>

<style  scoped>
.snapshot {
  @apply flex absolute cursor-pointer bg-gray-200 bg-opacity-70 dark-(bg-gray-800 bg-opacity-70) text-2xl -mt-1rem right-2rem p-2 z-100 rounded-full;
}

.save-btn {
  @apply bg-transparent border-none p-0 cursor-pointer text-inherit;
}
</style>