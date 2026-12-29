<script setup lang="ts">
const { data: stats } = useSiteStats()
</script>

<template>
	<div class="card-widget card-archives">
		<div class="item-headline">
			<Icon name="tabler:archive" class="item-icon" />
			<span>归档</span>
		</div>
		<ul class="card-archive-list">
			<li
				v-for="year in stats?.yearCounts ?? []"
				:key="year.name"
				class="card-archive-list-item"
			>
				<NuxtLink class="card-archive-list-link" :to="`/archives/${year.name}/`">
					<span class="card-archive-list-date">{{ year.name }}</span>
					<span class="card-archive-list-count">{{ year.count }}</span>
				</NuxtLink>
			</li>
		</ul>
	</div>
</template>
