<script setup>
import { toasts } from '../states/toast.js'
</script>

<template>
  <div class="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
    <div v-for="toast in toasts" :key="toast.id" role="status"
         class="bg-gray-900 border border-faro-accent text-white text-xs md:text-sm px-5 py-3 rounded-full shadow-glowBlue font-medium">
      {{ toast.message }}
    </div>
  </div>
</template>
