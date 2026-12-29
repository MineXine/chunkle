<script setup lang="ts">
import blogConfig from '~~/blog.config'

const props = defineProps<{
	title: string
	/** 文章路径，如 /posts/1.html */
	path: string
}>()

const fullUrl = computed(() => `${blogConfig.url}${props.path}`)
</script>

<template>
	<div class="post-copyright">
		<div class="post-copyright-row">
			<span class="post-copyright-label">文章标题</span>
			<span class="post-copyright-value">{{ title }}</span>
		</div>
		<div class="post-copyright-row">
			<span class="post-copyright-label">文章作者</span>
			<span class="post-copyright-value">{{ blogConfig.author.name }}</span>
		</div>
		<div class="post-copyright-row">
			<span class="post-copyright-label">文章链接</span>
			<a class="post-copyright-value" :href="fullUrl">{{ fullUrl }}</a>
		</div>
		<div class="post-copyright-row">
			<span class="post-copyright-label">版权声明</span>
			<a class="post-copyright-value" :href="blogConfig.copyright.url" target="_blank" rel="noopener nofollow">
				{{ blogConfig.copyright.abbr }}（{{ blogConfig.copyright.name }}）
			</a>
		</div>
	</div>
</template>

<style scoped lang="scss">
.post-copyright {
	padding: 12px 16px;
	background: var(--c-bg-soft);
	border-radius: 8px;
	font-size: 0.92rem;
	line-height: 2;
}

.post-copyright-row {
	display: flex;
	align-items: baseline;
	gap: 10px;
}

.post-copyright-label {
	flex-shrink: 0;
	font-weight: 600;
	color: var(--c-text);
}

.post-copyright-value {
	color: var(--c-text-1);
	word-break: break-all;
}

a.post-copyright-value {
	color: var(--c-primary);

	&:hover {
		color: var(--c-text-1);
	}
}
</style>
