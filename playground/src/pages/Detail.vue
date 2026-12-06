<script setup lang="ts">
import { MButton, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="mx-auto flex max-w-xl flex-col gap-4 p-4">
    <MCard variant="filled" class="p-4">
      <p class="mb-2 text-title-large">Detail {{ $route.params.id }}</p>
      <p class="mb-3 text-body-medium text-on-surface-variant">Back returns to the previous page.</p>
      <MButton variant="tonal" :to="`/detail/${$route.params.id === 'a' ? 'b' : 'a'}`">Go deeper</MButton>
    </MCard>
  </div>
</template>
