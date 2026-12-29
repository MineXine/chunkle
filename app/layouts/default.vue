<script setup lang="ts">
// 原站 body 顶层结构：#sidebar → #body-wrap(header/main/footer) → #console → #rightside → #local-search → 脚本容器 → .contact-info
</script>

<template>
	<div>
		<div id="web_bg"></div>
		<div id="svg_bg"></div>
		<BlogSidebar />
		<div id="body-wrap" class="page">
			<BlogHeader />
			<slot />
			<BlogFooter />
		</div>
		<BlogConsole />
		<BlogRightside />
		<BlogLocalSearch />
		<div><div class="js-pjax"></div></div>
		<BlogContactInfo />
	</div>
</template>
