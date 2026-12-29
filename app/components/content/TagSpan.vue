<script setup lang="ts">
/** 原站 {% span mods, text %} → span.p（行内） */
defineProps<{
	mods?: string
	text: string
}>()
</script>

<template>
	<span :class="['p', mods]">{{ text }}</span>
</template>
