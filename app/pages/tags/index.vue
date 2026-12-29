<script setup lang="ts">
useHead({ title: 'tags' })

const { data: posts } = await useAsyncData('tag-aggregate', () =>
	queryCollection('posts')
		.select('tags')
		.all(),
)

const tagCounts = computed(() => {
	const counts = new Map<string, number>()
	for (const post of posts.value ?? []) {
		for (const tag of post.tags) {
			counts.set(tag, (counts.get(tag) ?? 0) + 1)
		}
	}
	// 原站 cloudTags：按文章数升序
	return [...counts.entries()].sort((a, b) => a[1] - b[1])
})

// 字号 1.2–2.1em 线性映射文章数梯度（与原站 helper 同逻辑）
const uniqueSizes = computed(() => [...new Set(tagCounts.value.map(([, count]) => count))])

const tagStyle = (name: string, count: number) => {
	const ratio = uniqueSizes.value.length > 1
		? uniqueSizes.value.indexOf(count) / (uniqueSizes.value.length - 1)
		: 0
	const size = 1.2 + 0.9 * ratio
	// 原站为 Math.random 灰阶，此处用名称哈希保持构建稳定
	const hash = [...name].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) >>> 0
	const r = hash % 201
	const g = Math.floor(hash / 201) % 201
	const b = Math.floor(hash / 40401) % 201
	return { fontSize: `${size.toFixed(2)}em`, color: `rgb(${r}, ${g}, ${b})` }
}

const tagPath = (name: string) => `/tags/${encodeURIComponent(name)}`
</script>

<template>
	<main class="layout hide-aside" id="content-inner">
		<div id="page">
			<div class="tag-cloud-list is-center">
				<NuxtLink v-for="[name, count] in tagCounts" :key="name" class="tag-cloud" :style="tagStyle(name, count)" :to="tagPath(name)">
					{{ name }}
				</NuxtLink>
			</div>
		</div>
	</main>
</template>

<style scoped lang="scss">
@use '~/assets/css/breakpoints' as *;

.tag-cloud-list.is-center {
	text-align: center;
}

.tag-cloud {
	display: inline-block;
	padding: 0 8px;
	transition: all 0.3s;

	&:hover {
		color: var(--c-warm) !important;
		text-decoration: none;
		transform: scale(1.1);
	}

	@include below('mobile') {
		zoom: 0.85;
	}
}
</style>
