<script setup lang="ts">
/** 原站 {% checkbox mods, text %} → div.checkbox > input[type=checkbox] */
defineProps<{
	/** 颜色/形态修饰类，如 'plus green checked' */
	mods?: string
	checked?: boolean
}>()
</script>

<template>
	<div :class="['checkbox', mods]">
		<input type="checkbox" :checked="checked">
		<slot />
	</div>
</template>
