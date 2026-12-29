<script setup lang="ts">
/**
 * 原站 {% bdage right,left,logo||color,link,title||option %}
 * → object.ghbdage[data=shields.io badge]
 */
const props = defineProps<{
	right: string
	left: string
	logo?: string
	color?: string
	link?: string
	title?: string
	option?: string
}>()

const dataUrl = computed(() => {
	const left = encodeURI(props.left.trim())
	const right = encodeURI(props.right.trim())
	const color = props.color?.trim() || 'orange'
	return `https://img.shields.io/badge/${left}-${right}-orange?logo=${props.logo?.trim() || ''}&color=${color}&link=${props.link?.trim() || ''}&${props.option?.trim() || ''}`
})
</script>

<template>
	<object
		class="ghbdage"
		style="margin-inline:5px"
		:title="title || ''"
		standby="loading..."
		:data="dataUrl"
	/>
</template>
