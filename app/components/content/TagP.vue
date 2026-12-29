<script setup lang="ts">
/** 原站 {% p mods, text %} → p.p */
defineProps<{
	mods?: string
	text: string
}>()
</script>

<template>
	<p :class="['p', mods]">
		{{ text }}
	</p>
</template>
