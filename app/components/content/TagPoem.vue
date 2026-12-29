<script setup lang="ts">
/** 原站 {% poem title, author %} → div.poem */
defineProps<{
	title: string
	author?: string
}>()
</script>

<template>
	<div class="poem">
		<div class="poem-title">{{ title }}</div>
		<div class="poem-author">{{ author }}</div>
		<slot />
	</div>
</template>
