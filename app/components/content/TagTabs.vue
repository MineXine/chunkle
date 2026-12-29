<script setup lang="ts">
/** 原站 {% tabs name %} → div.tabs > ul.nav-tabs + div.tab-contents */
const props = defineProps<{ name: string }>()

// 原站：id = tabName.toLowerCase().split(' ').join('-')
const id = computed(() => props.name.toLowerCase().split(' ').join('-'))
</script>

<template>
	<div class="tabs" :id="id">
		<ul class="nav-tabs">
			<slot name="nav" />
		</ul>
		<div class="tab-contents">
			<slot />
		</div>
	</div>
</template>
