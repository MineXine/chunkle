<script setup lang="ts">
import blogConfig from '~~/blog.config'
</script>

<template>
	<div class="card-widget card-announcement">
		<div class="item-headline">
			<Icon name="tabler:speakerphone" class="item-icon" />
			<span>公告</span>
		</div>
		<!-- 内容来自构建期常量 blog.config.aside.announcement，与原站公告卡等价 -->
		<div class="announcement_content" v-html="blogConfig.aside.announcement" />
	</div>
</template>
