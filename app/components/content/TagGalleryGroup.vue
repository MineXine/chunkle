<script setup lang="ts">
/** 原站 {% galleryGroup name, desc, url, img %} → figure.gallery-group */
defineProps<{
	name: string
	desc: string
	url: string
	img: string
}>()
</script>

<template>
	<figure class="gallery-group">
		<img class="gallery-group-img no-lightbox" :src="img" alt="Group Image Gallery">
		<figcaption>
			<div class="gallery-group-name">{{ name }}</div>
			<p>{{ desc }}</p>
			<a :href="url" />
		</figcaption>
	</figure>
</template>
