<script setup lang="ts">
/** 原站 {% sitegroup [标题] %} → div.site-card-group */
const props = defineProps<{ title?: string }>()
</script>

<template>
	<div class="site-card-group">
		<p v-if="title" class="p h2">
			{{ title }}
		</p>
		<slot />
	</div>
</template>
