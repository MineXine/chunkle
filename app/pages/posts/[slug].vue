<script setup lang="ts">
import postStats from '~/data/post-stats.json'

const route = useRoute()

const path = route.path

const { data: post } = await useAsyncData(`post-${path}`, () =>
	queryCollection('posts')
		.path(path)
		.first(),
)

if (!post.value) {
	throw createError({ statusCode: 404, statusMessage: '文章不存在', fatal: true })
}

// 上下篇：按列表序（置顶 + 日期倒序）取相邻文章，与原站语义一致
const { data: adjacent } = await useAsyncData(`adjacent-${path}`, () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'cover', 'date')
		.all()
		.then((list) => {
			const index = list.findIndex(p => p.path === path)
			return {
				prev: index > 0 ? list[index - 1] : undefined,
				next: index >= 0 && index < list.length - 1 ? list[index + 1] : undefined,
			}
		}),
)

useHead({
	title: post.value.title,
	meta: [
		{ name: 'description', content: post.value.description || '' },
	],
})

// 原站字数/阅读时长由 hexo-wordcount 作用于 page.content，与最终渲染正文并不严格自洽，
// 只能按原站产物快照取值（scripts/extract-post-stats.mjs 生成）；缺失时回退正文统计。
const stats = computed(() => {
	const key = path.replace(/^\/posts\//, '').replace(/\.html$/, '')
	return postStats[key as keyof typeof postStats]
})
const wordCount = computed(() => stats.value?.words ?? countWords(post.value?.rawbody ?? ''))
const readingTime = computed(() => stats.value?.minutes ?? readingMinutes(wordCount.value))
</script>

<template>
	<main v-if="post" id="content-inner" class="layout page-post">
		<div id="post">
			<PostHeader :post="post" :word-count="wordCount" :reading-minutes="readingTime" />
			<article id="article-container" class="post-content">
				<ContentRenderer :value="post" />
			</article>
			<PostCopyright :title="post.title" :path="post.path" />
			<PostAdjacent :prev="adjacent?.prev" :next="adjacent?.next" />
		</div>
		<BlogAside variant="post" />
	</main>
</template>

<style scoped lang="scss">
.layout.page-post {
	padding-top: calc(var(--header-height) + 24px);
	padding-bottom: 40px;
}
</style>
