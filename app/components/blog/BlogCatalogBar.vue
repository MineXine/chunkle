<script setup lang="ts">
const { data: stats } = useSiteStats()
const categories = computed(() => stats.value?.categoryCounts ?? [])
</script>

<template>
	<div class="home-catalog-bar" id="catalog-bar">
		<i class="fa-fw fas fa-shapes"></i>
		<div class="home" id="catalog-list">
			<div class="category-bar-item catalog-shouye-item select" id="home-catalog-item">
				<a href="/">博客</a>
			</div>
			<div
				v-for="cat in categories"
				:key="cat.name"
				class="category-bar-item catalog-shouye-item"
				:id="cat.name"
			>
				<a :href="`/categories/${encodeURIComponent(cat.name)}/`">{{ cat.name }}</a>
			</div>
		</div>
		<a class="category-bar-more" href="/categories/">更多分类</a>
	</div>
</template>
