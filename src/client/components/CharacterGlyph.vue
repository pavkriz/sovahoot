<script setup lang="ts">
// One character glyph at the surrounding font size. Composite characters (an object with eyes)
// draw the overlay on top of the base glyph; offsets are in em, so any size works.
import { computed } from 'vue'
import { characterFit, characterParts } from '../../shared/avatars'

const props = defineProps<{ character: string }>()

const parts = computed(() => characterParts(props.character))
// Moving and scaling the whole glyph keeps the eyes where they were tuned relative to the base.
const glyphStyle = computed(() => {
  const f = characterFit(props.character)
  if (f.x === 0 && f.y === 0 && f.s === 1) return {}
  return { transform: `translate(${f.x}em, ${f.y}em) scale(${f.s})` }
})
const overlayStyle = computed(() => {
  const o = parts.value.overlay
  if (!o) return {}
  return { transform: `translate(calc(-50% + ${o.x}em), calc(-50% + ${o.y}em)) rotate(${o.r}deg) scale(${o.s})` }
})
</script>

<template>
  <span class="glyph emoji" :style="glyphStyle" :title="character"
    >{{ parts.base }}<span v-if="parts.overlay" class="overlay" :style="overlayStyle">{{ parts.overlay.glyph }}</span></span
  >
</template>

<style scoped>
.glyph {
  position: relative;
  display: inline-block;
  line-height: 1;
}
.overlay {
  position: absolute;
  left: 50%;
  top: 50%;
  transform-origin: center;
  pointer-events: none;
}
</style>
