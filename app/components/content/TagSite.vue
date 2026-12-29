<script setup lang="ts">
import { isSafeRedirect, toSafeHref } from '~~/shared/utils/safe-link'

/** 原站 {% site title, url=, screenshot=, avatar=, description= %} → a.site-card */
const props = defineProps<{
	title: string
	url: string
	screenshot: string
	avatar?: string
	description?: string
}>()

const href = computed(() => toSafeHref(props.url))
const external = computed(() => isSafeRedirect(props.url))
</script>

<template>
	<a
		class="site-card"
		:href="href"
		:target="external ? '_blank' : undefined"
		:rel="external ? 'external nofollow noopener noreferrer' : undefined"
	><div class="img">
		<img class="no-lightbox" :src="screenshot">
	</div><div class="info">
		<img v-if="avatar" class="no-lightbox" :src="avatar"><span class="title">{{ title }}</span><span v-if="description" class="desc">{{ description }}</span>
	</div></a>
</template>
