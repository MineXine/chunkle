<script setup lang="ts">
import blogConfig from '~~/blog.config'

useHead({
	title: blogConfig.title,
	titleTemplate: null,
})

const appConfig = useAppConfig()

const { data: posts } = await useAsyncData('home-posts', () =>
	queryCollection('posts')
		.order('sticky', 'DESC')
		.order('date', 'DESC')
		.select('title', 'path', 'description', 'cover', 'date', 'updated', 'categories', 'tags', 'sticky')
		.all(),
)

const totalPages = computed(() => Math.ceil((posts.value?.length ?? 0) / appConfig.perPage))
const pagePosts = computed(() => (posts.value ?? []).slice(0, appConfig.perPage))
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
				:flip="index % 2 === 1"
			/>
			<ZPagination :current="1" :total="totalPages" />
		</div>
		<BlogAside variant="home" />
	</main>
</template>
