<script setup lang="ts">
import blogConfig from '~~/blog.config'

const route = useRoute()
const appConfig = useAppConfig()

const page = computed(() => Math.max(1, Math.floor(Number(route.params.page) || 1)))

const { data: posts } = await useAsyncData('home-posts', () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'description', 'cover', 'date', 'updated', 'categories', 'tags', 'sticky')
		.all(),
)

const totalPages = computed(() => Math.ceil((posts.value?.length ?? 0) / appConfig.perPage))
const pagePosts = computed(() =>
	(posts.value ?? []).slice((page.value - 1) * appConfig.perPage, page.value * appConfig.perPage),
)

useHead({
	title: blogConfig.title,
	titleTemplate: null,
})

// /page/1 归一到 /
if (page.value === 1) {
	await navigateTo('/', { redirectCode: 301 })
}

// 越界页码 → 404
if (posts.value && page.value > totalPages.value) {
	throw createError({ statusCode: 404, statusMessage: '页面不存在', fatal: true })
}
</script>

<template>
	<main class="layout" id="content-inner">
		<div class="recent-posts" id="recent-posts">
			<BlogBbTimeList />
			<BlogTopGroup />
			<BlogCatalogBar />
			<PostArticle
				v-for="(post, index) in pagePosts"
				:key="post.path"
				:post="post"
				:flip="(index + (page - 1) * appConfig.perPage) % 2 === 1"
			/>
			<ZPagination :current="page" :total="totalPages" />
		</div>
		<BlogAside variant="home" />
	</main>
</template>
