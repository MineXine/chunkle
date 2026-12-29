<script setup lang="ts">
/** 原站 <!-- timeline 标题 --> 块 → div.timeline-item */
</script>

<template>
	<div class="timeline-item">
		<div class="timeline-item-title">
			<div class="item-circle">
				<slot name="title" />
			</div>
		</div>
		<div class="timeline-item-content">
			<slot />
		</div>
	</div>
</template>
