<script setup lang="ts">
const props = defineProps<{
	/** ISO 日期字符串 */
	date: string
	/** 前缀文案，如「发表于」 */
	label?: string
}>()

const formatted = computed(() => props.date.slice(0, 10))
</script>

<template>
	<time class="util-date" :datetime="date">{{ label }}{{ formatted }}</time>
</template>
