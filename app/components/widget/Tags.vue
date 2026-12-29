<script setup lang="ts">
import blogConfig from '~~/blog.config'
import type { NamedCount } from '~/composables/useSiteStats'

interface CloudTag extends NamedCount {
	fontSize: number
	color: string
}

/** Hexo tagcloud 口径：字号 1.1–1.5em，颜色 #999 → #99a9bf 线性插值 */
function lerpColor(start: string, end: string, ratio: number): string {
	const channel = (hex: string, i: number) => Number.parseInt(hex.slice(i, i + 2), 16)
	const rgb = [1, 3, 5].map(i =>
		Math.round(channel(start, i) + (channel(end, i) - channel(start, i)) * ratio),
	)
	return `#${rgb.map(v => v.toString(16).padStart(2, '0')).join('')}`
}

const { data: stats } = useSiteStats()

const cloudTags = computed<CloudTag[]>(() => {
	const list = (stats.value?.tagCounts ?? []).slice(0, blogConfig.aside.tagLimit)
	if (!list.length)
		return []
	const counts = list.map(tag => tag.count)
	const min = Math.min(...counts)
	const max = Math.max(...counts)
	const span = max - min
	return list.map((tag) => {
		const ratio = span === 0 ? 0 : (tag.count - min) / span
		return {
			...tag,
			fontSize: parseFloat((1.1 + 0.4 * ratio).toFixed(2)),
			color: lerpColor('#999999', '#99a9bf', ratio),
		}
	})
})
</script>

<template>
	<div class="card-widget card-tags">
		<div class="item-headline">
			<Icon name="tabler:tag" class="item-icon" />
			<span>标签</span>
		</div>
		<div class="card-tag-cloud">
			<NuxtLink
				v-for="tag in cloudTags"
				:key="tag.name"
				:to="`/tags/${encodeURIComponent(tag.name)}`"
				:style="{ fontSize: `${tag.fontSize}em`, color: tag.color }"
			>
				{{ tag.name }}
			</NuxtLink>
		</div>
	</div>
</template>
