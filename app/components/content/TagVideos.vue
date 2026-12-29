<script setup lang="ts">
/** 原站 {% videos[, mods][, col] %} → div.videos[col] */
defineProps<{
	mods?: string
	/** 每行列数，原站以 col 属性输出 */
	cols?: string | number
}>()
</script>

<template>
	<div :class="['videos', mods]" :col="cols">
		<slot />
	</div>
</template>
