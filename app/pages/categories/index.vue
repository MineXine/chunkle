<script setup lang="ts">
useHead({ title: '文章分类' })

const { data: posts } = await useAsyncData('category-aggregate', () =>
	queryCollection('posts')
		.select('categories')
		.all(),
)

const categoryCounts = computed(() => {
	const counts = new Map<string, number>()
	for (const post of posts.value ?? []) {
		for (const category of post.categories) {
			counts.set(category, (counts.get(category) ?? 0) + 1)
		}
	}
	return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-Hans-CN'))
})

const categoryPath = (name: string) => `/categories/${encodeURIComponent(name)}/`
</script>

<template>
	<main class="layout hide-aside" id="content-inner">
		<div id="page">
			<div class="category-lists">
				<ul class="category-list">
					<li v-for="[name, count] in categoryCounts" :key="name" class="category-list-item">
						<NuxtLink class="category-list-link" :to="categoryPath(name)">{{ name }}</NuxtLink>
						<span class="category-list-count">{{ count }}</span>
					</li>
				</ul>
			</div>
		</div>
	</main>
</template>

<style scoped lang="scss">
// 原站魔改分类云（page_style.pug + diy_css.pug）：胶囊卡片 + 圆点
.category-lists ul {
	padding: 0;
}

.category-list {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	text-align: center;
}

.category-list-item {
	position: relative;
	display: flex;
	align-items: center;
	width: fit-content;
	margin: 0.5em;
	padding: 0.2em 0.5em 0.2em 18px;
	font-size: 1.2em;
	background: var(--june-card-bg);
	border: var(--style-border-always);
	border-radius: 12px;
	box-shadow: var(--june-shadow-border);
	transition: all 0.3s ease-out;

	&::before {
		content: '';
		position: absolute;
		top: 0.67em;
		left: 0;
		width: 0.43em;
		height: 0.43em;
		border: 0.215em solid #49b1f5;
		border-radius: 0.43em;
		background: transparent;
		cursor: pointer;
		transition: all 0.3s ease-out;
	}

	&:hover::before {
		border-color: var(--pseudo-hover);
	}
}

.category-list-link {
	position: relative;
	padding-left: 0;
	color: var(--june-fontcolor);

	&:hover {
		color: var(--june-blue);
		text-decoration: none;
	}
}

.category-list-count {
	display: inline-block;
	min-width: 35px;
	margin-left: 8px;
	padding: 4px;
	color: var(--june-secondtext);
	font-size: 1rem;
	line-height: 1;
	text-align: center;
	background: var(--june-secondbg);
	border-radius: 6px;
	box-shadow: var(--june-shadow-border);
}
</style>
