<script setup lang="ts">
/** 原站 {% image url, alt=, width=, height=, bg= %} → div.img-wrap */
const props = defineProps<{
	src: string
	alt?: string
	width?: string
	height?: string
	bg?: string
}>()

const imgStyle = computed(() => {
	let style = ''
	if (props.width)
		style += `width:${props.width};`
	if (props.height)
		style += `height:${props.height};`
	return style || undefined
})
</script>

<template>
	<div class="img-wrap">
		<div class="img-bg" :style="bg ? `background:${bg}` : undefined">
			<img class="img" :src="src" :alt="alt" :style="imgStyle">
		</div>
		<span v-if="alt" class="image-caption">{{ alt }}</span>
	</div>
</template>
