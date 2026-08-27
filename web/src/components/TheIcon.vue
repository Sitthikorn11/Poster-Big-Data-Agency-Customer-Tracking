<template>
  <svg class="icon" :style="{ width: size + 'px', height: size + 'px' }">
    <use :href="`#i-${name}`" />
  </svg>
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 22 }
})
</script>
