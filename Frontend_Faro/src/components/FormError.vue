<script setup>
// Riquadro di errore: si vede solo se "message" non è vuoto
defineProps({ message: String })
</script>

<template>
  <div v-if="message" role="alert"
       class="flex items-center gap-2.5 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-400 text-xs shadow-glowRed">
    <i class="fa-solid fa-triangle-exclamation text-sm flex-shrink-0" aria-hidden="true"></i>
    <span>{{ message }}</span>
  </div>
</template>
