<script setup lang="ts">
/** 原站 {% icon name, size %} → svg.icon > use（行内图标） */
const props = defineProps<{
	/** 图标 symbol id，如 'icon-boar' */
	name: string
	/** 尺寸（em），原站缺省 1 */
	size?: string | number
}>()

const style = computed(() => {
	const size = props.size || 1
	return `width:${size}em; height:${size}em`
})
</script>

<template>
	<svg class="icon" :style="style" aria-hidden="true"><use :xlink:href="`#${name}`" /></svg>
</template>
