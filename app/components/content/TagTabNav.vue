<script setup lang="ts">
/** 原站 tabs 的导航项 → li.tab > button[data-href] */
defineProps<{
	/** 对应内容块的 id */
	href: string
	title: string
	active?: boolean
}>()
</script>

<template>
	<li :class="['tab', { active }]">
		<button type="button" :data-href="`#${href}`">{{ title }}</button>
	</li>
</template>
