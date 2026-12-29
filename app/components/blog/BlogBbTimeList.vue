<script setup lang="ts">
import blogConfig from '~~/blog.config'

const bber = blogConfig.bber

function goEssay() {
	navigateTo(bber.href)
}
</script>

<template>
	<div class="bbTimeList container" id="bbTimeList">
		<svg class="icon bber-logo iconfont icon-chrome" title="即刻短文" aria-hidden="true" @click="goEssay">
			<use xlink:href="#icon-chrome"></use>
		</svg>
		<div class="swiper-container swiper-no-swiping essay_bar_swiper_container" id="bbtalk" tabindex="-1">
			<div class="swiper-wrapper" id="bber-talk" @click="goEssay">
				<div v-for="slide in bber.slides" :key="slide" class="li-style swiper-slide">{{ slide }}</div>
			</div>
		</div>
		<i class="bber-gotobb fas fa-arrow-circle-right" title="查看全文" @click="goEssay"></i>
	</div>
</template>
