<script setup lang="ts">
/** 原站 {% audio url %} → div.audio */
defineProps<{ src: string }>()
</script>

<template>
	<div class="audio">
		<audio controls preload><source :src="src" type="audio/mp3">Your browser does not support the audio tag.</audio>
	</div>
</template>
