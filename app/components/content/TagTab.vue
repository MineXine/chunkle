<script setup lang="ts">
/** 原站 tabs 的内容块 → div.tab-item-content + 回到顶部按钮 */
defineProps<{
	id: string
	active?: boolean
}>()
</script>

<template>
	<div :class="['tab-item-content', { active }]" :id="id">
		<slot />
		<button type="button" class="tab-to-top" aria-label="scroll to top"><i class="fas fa-arrow-up" /></button>
	</div>
</template>
