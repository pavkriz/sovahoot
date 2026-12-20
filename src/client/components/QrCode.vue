<script setup lang="ts">
// QR code pointing at the home page (or any given URL), drawn as inline SVG on a white tile.
import { computed, ref, watchEffect } from 'vue'
import { qrSvg } from '../qr'

const props = withDefaults(defineProps<{ url?: string; size?: number }>(), { size: 200 })

const target = computed(() => props.url ?? `${location.origin}/`)
const svg = ref('')
watchEffect(async () => {
  const url = target.value
  const markup = await qrSvg(url)
  if (url === target.value) svg.value = markup
})
</script>

<template>
  <div
    class="qr"
    data-testid="qr-code"
    :data-url="target"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="`QR kód: ${target}`"
    v-html="svg"
  />
</template>

<style scoped>
.qr {
  flex: none;
  padding: 8px;
  background: #fff;
  border-radius: 12px;
  box-sizing: content-box;
  box-shadow: 0 4px 0 rgba(0, 0, 0, 0.15);
}
.qr :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
