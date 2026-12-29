<script setup lang="ts">
import type { PostItem } from '~/types/post'

const route = useRoute()
const name = decodeURIComponent(route.params.tag as string)

const { data: posts } = await useAsyncData(`tag-posts-${name}`, () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'cover', 'date', 'categories', 'tags')
		.all()
		.then(list => list.filter(post => post.tags.includes(name))),
)

if (!posts.value?.length) {
	throw createError({ statusCode: 404, statusMessage: '标签不存在', fatal: true })
}

useHead({ title: `标签 - ${name}` })
</script>

<template>
	<main class="layout hide-aside" id="content-inner">
		<div id="tag">
			<ZArticleSort :title="`标签 - ${name}`" :posts="(posts ?? []) as PostItem[]" />
		</div>
	</main>
</template>
