<script setup lang="ts">
/** 原站 {% radio mods, text %} → div.checkbox > input[type=radio] */
defineProps<{
	mods?: string
	checked?: boolean
}>()
</script>

<template>
	<div :class="['checkbox', mods]">
		<input type="radio" :checked="checked">
		<slot />
	</div>
</template>
