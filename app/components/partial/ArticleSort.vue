<script setup lang="ts">
import type { PostItem } from '~/types/post'

const props = defineProps<{
	/** 排序标题，如「文章 - 23」「分类 - 前端」（原站不含计数时传空计数） */
	title: string
	/** 日期倒序排列的文章列表 */
	posts: PostItem[]
}>()

interface YearGroup {
	year: string
	items: Array<PostItem & { index: number }>
}

const groups = computed<YearGroup[]>(() => {
	const result: YearGroup[] = []
	for (const post of props.posts) {
		const year = post.date.slice(0, 4)
		const last = result[result.length - 1]
		if (last?.year === year) {
			last.items.push({ ...post, index: last.items.length + 1 })
		}
		else {
			result.push({ year, items: [{ ...post, index: 1 }] })
		}
	}
	return result
})

const totalCount = computed(() => props.posts.length)

const categoryPath = (name: string) => `/categories/${encodeURIComponent(name)}/`
const tagPath = (name: string) => `/tags/${encodeURIComponent(name)}`
</script>

<template>
	<div class="article-sort-title">{{ title }} - {{ totalCount }}</div>
	<div class="article-sort">
		<template v-for="group in groups" :key="group.year">
			<div class="article-sort-item year">{{ group.year }}</div>
			<div v-for="item in group.items" :key="item.path" class="article-sort-item" :class="{ 'no-article-cover': !item.cover }">
				<NuxtLink v-if="item.cover" class="article-sort-item-img" :to="item.path" :title="item.title">
					<img :src="item.cover" :alt="item.title" loading="lazy">
				</NuxtLink>
				<div class="article-sort-item-info">
					<NuxtLink class="article-sort-item-title" :to="item.path" :title="item.title">{{ item.title }}</NuxtLink>
					<span class="article-sort-item-index">{{ item.index }}</span>
					<div class="article-meta-wrap">
						<span v-if="item.categories.length" class="article-sort-item-categories">
							<Icon name="tabler:folder" class="sort-meta-icon" />
							<template v-for="(category, i) in item.categories" :key="category">
								<NuxtLink class="article-meta__categories" :to="categoryPath(category)">{{ category }}</NuxtLink>
								<span v-if="i < item.categories.length - 1" class="article-meta__link">•</span>
							</template>
						</span>
						<span v-if="item.tags.length" class="article-sort-item-tags">
							<Icon name="tabler:tags" class="sort-meta-icon" />
							<template v-for="(tag, i) in item.tags" :key="tag">
								<NuxtLink class="article-meta__tags" :to="tagPath(tag)">{{ tag }}</NuxtLink>
								<span v-if="i < item.tags.length - 1" class="article-meta__link">•</span>
							</template>
						</span>
					</div>
					<UtilDate class="article-sort-item-time" :date="item.date" />
				</div>
			</div>
		</template>
	</div>
</template>

<style scoped lang="scss">
@use '~/assets/css/breakpoints' as *;

// 时间轴竖线色：lighten($light-blue, 20%)
$timeline: #a4d2f9;

.article-sort-title {
	position: relative;
	margin-left: 10px;
	padding-bottom: 20px;
	padding-left: 20px;
	color: var(--c-text);
	font-size: 1.72em;
	font-weight: 700;

	&:hover::before {
		border-color: var(--pseudo-hover);
	}

	&::before {
		content: '';
		position: absolute;
		top: calc((100% - 36px) / 2);
		left: -9px;
		z-index: 1;
		width: 10px;
		height: 10px;
		border: 5px solid var(--c-primary);
		border-radius: 10px;
		background: var(--ld-bg-card);
		transition: all 0.2s ease-in-out;
	}

	&::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 0;
		z-index: 0;
		width: 2px;
		height: 1.5em;
		background: $timeline;
	}
}

// 原站魔改（page_style.pug）：双列卡片流
.article-sort {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	margin-left: 10px;
	padding-left: 0;
	border-left: 2px solid $timeline;
}

.article-sort-item {
	position: relative;
	display: flex;
	align-items: center;
	margin: 7.5px 0;
	padding: 8px;
	width: calc(50% - 7.5px);
	border-radius: 12px;
	background: var(--ah-card-bg);
	transition: all 0.2s ease-in-out;

	&::before {
		content: '';
		position: absolute;
		left: -8px;
		width: 6px;
		height: 6px;
		border: 3px solid var(--c-primary);
		border-radius: 6px;
		background: var(--ld-bg-card);
		transition: all 0.2s ease-in-out;
	}

	&:hover::before {
		border-color: var(--pseudo-hover);
	}

	&.no-article-cover {
		height: 80px;
		padding-left: 80px;

		.article-sort-item-info {
			padding: 0;
		}
	}

	&.year {
		display: block;
		margin-bottom: 0;
		padding: 0;
		width: 100%;
		background: none;
		color: var(--c-text);
		font-size: 1.43em;
		font-weight: 700;

		&::before {
			border-color: var(--pseudo-hover);
		}

		&:hover::before {
			border-color: var(--c-primary);
		}
	}
}

.article-sort-item-img {
	overflow: hidden;
	flex-shrink: 0;
	width: 160px;
	height: 90px;
	border: 1px solid var(--ah-hover-bg);
	border-radius: 7px;

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 7px;
		transition: filter 375ms ease-in 0.2s, transform 0.6s;

		&:hover {
			transform: scale(1.1);
		}
	}
}

.article-sort-item-info {
	flex: 1;
	position: relative;
	min-width: 0;
	padding: 0 10px;
}

.article-sort-item-title {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	overflow: hidden;
	-webkit-line-clamp: 2;
	color: var(--c-text-1);
	font-size: 17px;
	font-weight: 700;
	line-height: 1.4em;
	transition: all 0.3s;

	&:hover {
		color: var(--btn-hover-color);
		text-decoration: none;
	}
}

.article-sort-item-index {
	display: none;
}

.article-meta-wrap {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	margin-top: 2px;
	color: var(--dark-grey);
	font-size: 95%;
}

.article-sort-item-categories,
.article-sort-item-tags {
	display: inline-flex;
	align-items: center;
	flex-wrap: wrap;
}

.sort-meta-icon {
	width: 1em;
	height: 1em;
	margin-right: 3px;
}

.article-meta__categories,
.article-meta__tags {
	color: var(--dark-grey);

	&:hover {
		color: var(--btn-hover-color);
		text-decoration: none;
	}
}

.article-meta__link {
	color: var(--dark-grey);
	margin: 0 3px;
}

.article-sort-item-time {
	position: absolute;
	right: 10px;
	bottom: 10px;
	color: var(--dark-grey);
	font-size: 14px;
	line-height: 14px;

	time {
		cursor: default;
	}
}

@include below('mobile') {
	.article-sort-item {
		width: 100%;
	}

	.article-sort-item-img {
		width: 100px;
		height: 80px;
	}
}
</style>
