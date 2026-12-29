<script setup lang="ts">
/** 原站 {% note [type] [icon] [style] %} → div.note；cls 为原站 args.join(' ') 的完整类名串 */
defineProps<{
	/** 除 'note' 外的完整类名串，如 'info flat' / 'info no-icon flat' */
	cls?: string
	/** FontAwesome 图标类名（原站第二个倒数参数以 fa 开头时） */
	icon?: string
}>()
</script>

<template>
	<div :class="['note', cls]">
		<i v-if="icon" :class="['note-icon', icon]" />
		<slot />
	</div>
</template>
