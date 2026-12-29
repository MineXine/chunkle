<script setup lang="ts">
/** 原站 {% video url %} → div.video */
defineProps<{ src: string }>()
</script>

<template>
	<div class="video">
		<video controls preload><source :src="src" type="video/mp4">Your browser does not support the video tag.</video>
	</div>
</template>
