<script setup lang="ts">
/**
 * Butterfly 侧栏骨架（#aside-content）：作者卡/公告卡 + sticky 区。
 * 原站 aside 组成：首页 = 作者/公告/最新文章/标签/归档/站点资讯；
 * 文章页 = 作者/公告/最新文章（diy 未启用的日历、推荐等卡片不迁移）。
 */
const props = withDefaults(defineProps<{
	/** 页面形态：home 显示全部卡片，post 仅到最新文章 */
	variant?: 'home' | 'post'
}>(), {
	variant: 'home',
})

const isFull = computed(() => props.variant === 'home')
</script>

<template>
	<div id="aside-content" class="aside-content">
		<WidgetAuthor />
		<WidgetAnnouncement />
		<div class="sticky_layout">
			<WidgetRecentPosts />
			<template v-if="isFull">
				<WidgetTags />
				<WidgetArchives />
				<WidgetWebinfo />
			</template>
		</div>
	</div>
</template>
