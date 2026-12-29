<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error.statusCode === 404)

useHead({ title: '页面没有找到' })

function backHome() {
	clearError({ redirect: '/' })
}
</script>

<template>
	<div class="error-shell">
		<BlogHeader />
		<div class="error-box">
			<div id="error-wrap">
				<div class="error-content">
					<div class="error-img" />
					<div class="error-info">
						<h1 class="error_title">{{ is404 ? '404' : error.statusCode }}</h1>
						<div class="error_subtitle">{{ is404 ? '请尝试站内搜索寻找文章' : (error.statusMessage || '页面出现错误') }}</div>
						<button class="button--animated" type="button" @click="backHome">
							<Icon name="tabler:rocket" class="error-rocket" />
							回到主页
						</button>
					</div>
				</div>
			</div>
		</div>
		<BlogFooter />
	</div>
</template>

<style scoped lang="scss">
@use '~/assets/css/breakpoints' as *;

.error-shell {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
}

.error-box {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	padding: 1rem;
	padding-top: 0;
}

#error-wrap {
	display: flex;
	justify-content: center;
	width: 100%;
	margin-top: 1rem;
	position: relative;
}

.error-content {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	width: 100%;
	height: 22rem;
	max-width: 800px;
	margin: 0 1rem;
	background: var(--ld-bg-card);
	border: var(--style-border-always);
	border-radius: 12px;
	position: relative;
	transition: all 0.3s ease 0s;
}

.error-img {
	flex: 1 1 0%;
	width: 600px;
	height: 100%;
	background-color: #307af6;
	background-image: url('https://bu.dusays.com/2023/05/08/645907596997d.gif');
	background-position: center center;
	background-size: cover;
	border-top-left-radius: 8px;
	border-bottom-left-radius: 8px;
}

.error-info {
	flex: 1 1 0%;
	padding: 0.5rem;
	text-align: center;
	color: var(--c-text-1);
	font-size: 14px;
}

.error_title {
	color: var(--c-text);
	font-size: 9em;
	line-height: 1;
}

.error_subtitle {
	word-break: break-word;
	font-size: 1.6em;
}

.error-info .button--animated {
	display: inline-flex;
	align-items: center;
	margin-top: 0.5rem;
	padding: 0.3rem 1.5rem;
	background: var(--btn-bg);
	color: var(--btn-color);
	border: none;
	border-radius: 8px;
	cursor: pointer;
	font: inherit;
	transition: 0.3s;

	&:hover {
		background: var(--btn-hover-color);
		color: #fff;
	}
}

.error-rocket {
	width: 1em;
	height: 1em;
	padding-right: 0.3rem;
}

@include below('mobile') {
	#error-wrap {
		margin-top: 0;
	}

	.error-content {
		flex-direction: column;
		height: 25rem;
		margin: 0;
	}

	.error-img {
		width: 100%;
		border-radius: 12px;
	}

	.error-info {
		flex: 1.1 1 0%;
		width: 100%;
		padding-bottom: 2rem;
	}

	.error_title {
		font-size: 4rem;
	}
}
</style>
