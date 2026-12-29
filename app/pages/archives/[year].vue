<script setup lang="ts">
import type { PostItem } from '~/types/post'

const route = useRoute()
const year = computed(() => String(route.params.year))

useHead({ title: `归档 - ${year.value}` })

const { data: posts } = await useAsyncData(`archive-year-${year.value}`, () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'cover', 'date', 'categories', 'tags')
		.all()
		.then(list => list.filter(post => post.date.slice(0, 4) === year.value)),
)

if (!posts.value?.length) {
	throw createError({ statusCode: 404, statusMessage: '归档不存在', fatal: true })
}
</script>

<template>
	<main class="layout hide-aside" id="content-inner">
		<div id="archive">
			<ZArticleSort :title="year" :posts="(posts ?? []) as PostItem[]" />
		</div>
	</main>
</template>
