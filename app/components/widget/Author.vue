<script setup lang="ts">
import blogConfig from '~~/blog.config'

const { data: stats } = useSiteStats()
</script>

<template>
	<div class="card-widget card-info">
		<div class="is-center">
			<div class="avatar-img">
				<img :src="blogConfig.author.avatar" :alt="blogConfig.author.name">
			</div>
			<div class="author-info__name">{{ blogConfig.author.name }}</div>
			<div class="author-info__description">{{ blogConfig.aside.authorDescription }}</div>
		</div>

		<div class="card-info-data site-data is-center">
			<a href="/archives/">
				<div class="headline">文章</div>
				<div class="length-num">{{ stats?.postCount ?? 0 }}</div>
			</a>
			<a href="/tags/">
				<div class="headline">标签</div>
				<div class="length-num">{{ stats?.tagCount ?? 0 }}</div>
			</a>
			<a href="/categories/">
				<div class="headline">分类</div>
				<div class="length-num">{{ stats?.categoryCount ?? 0 }}</div>
			</a>
		</div>

		<a id="card-info-btn" :href="blogConfig.aside.button.link" target="_blank" rel="noopener">
			<Icon :name="blogConfig.aside.button.icon" class="item-icon" />
			<span>{{ blogConfig.aside.button.text }}</span>
		</a>

		<div class="card-info-social-icons is-center">
			<a
				v-for="social in blogConfig.aside.socials"
				:key="social.link"
				class="social-icon"
				:href="social.link"
				:title="social.name"
				target="_blank"
				rel="noopener"
			>
				<Icon :name="social.icon" class="item-icon" />
			</a>
		</div>
	</div>
</template>
