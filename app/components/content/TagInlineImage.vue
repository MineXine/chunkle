<script setup lang="ts">
/** 原站 {% inlineimage url, height= %} → img.inline（行内表情图） */
const props = defineProps<{
	src: string
	height?: string
}>()

const style = computed(() => `height:${props.height || '1.5em'}`)
</script>

<template>
	<img no-lazy class="inline" :src="src" :style="style">
</template>
