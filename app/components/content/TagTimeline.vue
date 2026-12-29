<script setup lang="ts">
/** 原站 {% timeline 标题,color %} → div.timeline */
defineProps<{ color?: string }>()
</script>

<template>
	<div :class="['timeline', color]">
		<div v-if="$slots.title" class="timeline-item headline">
			<div class="timeline-item-title">
				<div class="item-circle">
					<slot name="title" />
				</div>
			</div>
		</div>
		<slot />
	</div>
</template>
