<script setup lang="ts">
import type { PostItem } from '~/types/post'

defineProps<{
	prev?: PostItem
	next?: PostItem
}>()
</script>

<template>
	<nav class="post-adjacent" aria-label="上下篇文章">
		<NuxtLink v-if="prev" class="adjacent-item" :to="prev.path" :title="prev.title">
			<img class="adjacent-cover" :src="prev.cover || '/img/404.jpg'" :alt="`封面：${prev.title}`" loading="lazy">
			<div class="adjacent-info">
				<div class="adjacent-label">上一篇</div>
				<div class="adjacent-title">{{ prev.title }}</div>
			</div>
		</NuxtLink>
		<div v-else class="adjacent-item is-empty" aria-hidden="true" />

		<NuxtLink v-if="next" class="adjacent-item is-next" :to="next.path" :title="next.title">
			<img class="adjacent-cover" :src="next.cover || '/img/404.jpg'" :alt="`封面：${next.title}`" loading="lazy">
			<div class="adjacent-info">
				<div class="adjacent-label">下一篇</div>
				<div class="adjacent-title">{{ next.title }}</div>
			</div>
		</NuxtLink>
		<div v-else class="adjacent-item is-empty is-next" aria-hidden="true" />
	</nav>
</template>

<style scoped lang="scss">
@use '~/assets/css/breakpoints' as *;

.post-adjacent {
	display: flex;
	gap: 16px;
	margin-top: 24px;
}

.adjacent-item {
	position: relative;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	height: 150px;
	background: var(--c-bg-3);
	border-radius: 10px;
	overflow: hidden;

	&.is-next {
		justify-content: flex-end;
	}

	&.is-empty {
		background: var(--c-bg-2);
	}
}

.adjacent-cover {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	object-fit: cover;
	transition: transform 0.6s var(--motion-easing);
}

.adjacent-item:hover .adjacent-cover {
	transform: scale(1.1);
}

.adjacent-item::before {
	content: '';
	position: absolute;
	inset: 0;
	background: rgb(0 0 0 / 40%);
	z-index: 1;
}

.adjacent-info {
	position: relative;
	z-index: 2;
	max-width: 85%;
	padding: 0 20px;
	color: #fff;
}

.is-next .adjacent-info {
	text-align: right;
}

.adjacent-label {
	font-size: 0.85rem;
	opacity: 0.9;
}

.adjacent-title {
	margin-top: 4px;
	font-size: 1.05rem;
	font-weight: 600;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
}

.adjacent-item:hover .adjacent-title {
	text-decoration: underline;
}

@include below('mobile') {
	.post-adjacent {
		flex-direction: column;
	}

	.adjacent-item {
		min-height: 120px;
	}
}
</style>
