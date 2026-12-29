<script setup lang="ts">
import type { PostItem } from '~/types/post'

const route = useRoute()
const name = decodeURIComponent(route.params.category as string)

const { data: posts } = await useAsyncData(`category-posts-${name}`, () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'cover', 'date', 'categories', 'tags')
		.all()
		.then(list => list.filter(post => post.categories.includes(name))),
)

if (!posts.value?.length) {
	throw createError({ statusCode: 404, statusMessage: '分类不存在', fatal: true })
}

useHead({ title: `分类 - ${name}` })
</script>

<template>
	<main class="layout hide-aside" id="content-inner">
		<div id="category">
			<ZArticleSort :title="`分类 - ${name}`" :posts="(posts ?? []) as PostItem[]" />
		</div>
	</main>
</template>
