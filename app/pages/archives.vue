<script setup lang="ts">
import type { PostItem } from '~/types/post'

useHead({ title: '归档' })

const { data: posts } = await useAsyncData('archive-posts', () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'cover', 'date', 'categories', 'tags')
		.all(),
)
</script>

<template>
	<main class="layout hide-aside" id="content-inner">
		<div id="archive">
			<ZArticleSort title="文章" :posts="(posts ?? []) as PostItem[]" />
		</div>
	</main>
</template>
