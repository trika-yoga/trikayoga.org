<script setup>
import { data } from './sutras.data.js'

const stanzas = data['https://trikayoga.org/texts/shiva-sutra/stanzas']
</script>

<template lang="pug">
article
    section(v-for="stanza in stanzas" :key="stanza")
        p {{ stanza }}
</template>