<script setup>
// Campo password con l'occhio per mostrare/nascondere. Si usa con v-model.
import { ref } from 'vue'
import { t } from '../i18n/index.js'

const model = defineModel({ type: String, default: '' })
defineProps({ id: String, autocomplete: String, ariaLabel: String, placeholder: String })

const visible = ref(false)
</script>

<template>
  <div class="relative">
    <i class="fa-solid fa-lock absolute left-4 top-3.5 text-gray-400 text-sm" aria-hidden="true"></i>
    <input :id="id" v-model="model" :type="visible ? 'text' : 'password'" :autocomplete="autocomplete"
           :aria-label="ariaLabel" :placeholder="placeholder"
           class="w-full glass-input text-sm rounded-xl pl-11 pr-12 py-3 text-white">
    <button type="button" class="pw-toggle" :aria-pressed="visible"
            :aria-label="t(visible ? 'c.hidePass' : 'c.showPass')" @click="visible = !visible">
      <i :class="visible ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'" aria-hidden="true"></i>
    </button>
  </div>
</template>
