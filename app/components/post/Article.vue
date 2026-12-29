<script setup lang="ts">
import type { PostItem } from '~/types/post'

const props = withDefaults(defineProps<{
	post: PostItem
	/** 封面朝右（偶数卡片与奇数交替，对应原站 post_cover left/right） */
	flip?: boolean
}>(), {
	flip: false,
})

const cover = computed(() => props.post.cover || '/img/404.jpg')

// 原站 meta 时间文案为 Asia/Shanghai 墙钟时间，datetime 为原始 ISO
const pad = (n: number) => String(n).padStart(2, '0')
function cnParts(iso?: string) {
	if (!iso) return null
	const d = new Date(iso)
	if (Number.isNaN(d.getTime())) return null
	const t = new Date(d.getTime() + 8 * 3600 * 1000)
	return {
		date: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`,
		time: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())}`,
	}
}

const created = computed(() => cnParts(props.post.date))
const updated = computed(() => cnParts(props.post.updated))
const fullTime = (p: ReturnType<typeof cnParts>) => (p ? `${p.date} ${p.time}` : '')

const catHref = (name: string) => `/categories/${encodeURIComponent(name)}/`
const tagHref = (name: string) => `/tags/${encodeURIComponent(name)}/`
</script>

<template>
	<div class="recent-post-item">
		<div class="post_cover" :class="flip ? 'right' : 'left'">
			<a :href="post.path" :title="post.title">
				<img
					class="post_bg"
					:src="cover"
					:alt="post.title"
					onerror="this.onerror=null;this.src='/img/404.jpg'"
				>
			</a>
		</div>
		<div class="recent-post-info">
			<a class="article-title" :href="post.path" :title="post.title">
				{{ post.title }}<span v-if="post.sticky" class="article-meta"><i class="fas fa-thumbtack sticky"></i><span class="sticky">置顶</span></span>
			</a>
			<div class="article-meta-wrap">
				<span class="post-meta-date">
					<svg class="meta_icon post-ui-icon" style="width:21px;height:21px;position:relative;top:6px"><use xlink:href="#icon-rili"></use></svg>
					<span class="article-meta-label">发表于</span>
					<time
						v-if="created"
						class="post-meta-date-created"
						:datetime="post.date"
						:title="`发表于 ${fullTime(created)}`"
					>{{ created.date }}</time>
					<span class="article-meta-separator">|</span>
					<svg class="meta_icon post-ui-icon" style="width:13px;height:13px;position:relative;top:2px"><use xlink:href="#icon-gengxin1"></use></svg>
					<span class="article-meta-label">更新于</span>
					<time
						v-if="updated"
						class="post-meta-date-updated"
						:datetime="post.updated"
						:title="`更新于 ${fullTime(updated)}`"
					>{{ updated?.date }}</time>
					<span class="article-meta-separator">|</span>
				</span>
				<br>
				<span v-if="post.categories.length" class="article-meta">
					<span class="article-meta-separator">|</span>
					<svg class="meta_icon post-ui-icon" style="width:12px;height:12px;position:relative;top:1px"><use xlink:href="#icon-fenlei"></use></svg>
					<a
						v-for="cat in post.categories"
						:key="cat"
						class="article-meta__categories"
						:href="catHref(cat)"
					>{{ cat }}</a>
				</span>
				<span v-if="post.tags.length" class="article-meta tags">
					<span class="article-meta-separator">|</span>
					<svg class="meta_icon post-ui-icon" style="width:13px;height:13px;position:relative;top:2px"><use xlink:href="#icon-biaoqian"></use></svg>
					<template v-for="(tag, i) in post.tags" :key="tag">
						<a class="article-meta__tags" :href="tagHref(tag)">{{ tag }}</a>
						<span v-if="i < post.tags.length - 1" class="article-meta-link">•</span>
					</template>
				</span>
			</div>
			<div class="content">{{ post.description }}</div>
		</div>
	</div>
</template>
