<script setup lang="ts">
import blogConfig from '~~/blog.config'

const { data: posts } = await useAsyncData('aside-recent-posts', () =>
	queryCollection('posts')
		.order('date', 'DESC')
		.select('title', 'path', 'cover', 'date')
		.all()
		.then(list => list.slice(0, blogConfig.aside.recentPostLimit)),
)
</script>

<template>
	<div class="card-widget card-recent-post">
		<div class="item-headline">
			<Icon name="tabler:lifebuoy" class="item-icon" />
			<span>最新文章</span>
		</div>
		<div class="aside-list">
			<NuxtLink
				v-for="post in posts"
				:key="post.path"
				class="aside-list-item"
				:to="post.path"
				:title="post.title"
			>
				<div class="thumbnail">
					<img :src="post.cover || '/img/404.jpg'" :alt="post.title" loading="lazy">
				</div>
				<div class="content">
					<div class="title">{{ post.title }}</div>
					<time :datetime="post.date">{{ post.date.slice(0, 10) }}</time>
				</div>
			</NuxtLink>
		</div>
	</div>
</template>
