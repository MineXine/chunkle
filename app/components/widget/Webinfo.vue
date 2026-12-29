<script setup lang="ts">
const { data: stats } = useSiteStats()

const { data: remote } = await useFetch('/api/site-stats')

/** 7.5w 格式化（Hexo totalcount 展示口径） */
const wordText = computed(() => {
	const count = remote.value?.wordCount ?? 0
	if (count >= 10000)
		return `${(count / 10000).toFixed(1).replace(/\.0$/, '')}w`
	return String(count)
})
</script>

<template>
	<div class="card-widget card-webinfo">
		<div class="item-headline">
			<Icon name="tabler:chart-line" class="item-icon" />
			<span>网站资讯</span>
		</div>
		<div class="webinfo">
			<div class="webinfo-item">
				<div class="item-name">文章数目 :</div>
				<div class="item-count">{{ stats?.postCount ?? 0 }}</div>
			</div>
			<div class="webinfo-item">
				<div class="item-name">本站总字数 :</div>
				<div class="item-count">{{ wordText }}</div>
			</div>
			<!-- 原站的访客数/访问量依赖不继更的 busuanzi 服务，不迁移 -->
			<div class="webinfo-item">
				<div class="item-name">最后更新时间 :</div>
				<div class="item-count">{{ remote?.lastPushDate ?? '—' }}</div>
			</div>
		</div>
	</div>
</template>
