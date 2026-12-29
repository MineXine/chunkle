<script setup lang="ts">
import { flinkBannerAvatars, friendLinkGroups } from '~/utils/links'

useHead({ title: '友人圈' })

// banner 头像两两成对，渲染两遍以配合 rowup 无缝滚动
const bannerPairs = computed(() => {
	const pairs: Array<{ avatar: string, link: string, name: string }[]> = []
	for (let i = 0; i + 1 < flinkBannerAvatars.length; i += 2) {
		pairs.push([flinkBannerAvatars[i], flinkBannerAvatars[i + 1]])
	}
	if (flinkBannerAvatars.length % 2 === 1) {
		pairs.push([flinkBannerAvatars[flinkBannerAvatars.length - 1]])
	}
	return pairs
})

const siteshotOf = (link: string, siteshot?: string) =>
	siteshot || `https://s0.wp.com/mshots/v1/${link}?w=400&h=300`
</script>

<template>
	<main class="layout hide-aside no-card" id="content-inner">
		<div id="page" class="flink-page">
			<div id="flink_top">
				<div id="flink-banners">
					<div class="banner-top-box">
						<div class="flink-banners-title">
							<div class="banners-title-small">友情链接</div>
							<div class="banners-title-big">与数百名博主无限进步</div>
						</div>
						<div class="banner-button-group">
							<a class="banner-button secondary" href="https://www.travellings.cn/go.html" target="_blank" rel="noopener">
								<Icon name="tabler:send" class="banner-button-icon" />
								<span class="banner-button-text">随机访问</span>
							</a>
							<a class="banner-button" href="#flink-apply">
								<Icon name="tabler:circle-arrow-right" class="banner-button-icon" />
								<span class="banner-button-text">申请友链</span>
							</a>
						</div>
					</div>
					<div id="skills-tags-group-all">
						<div class="tags-group-wrapper">
							<template v-for="copy in 2" :key="copy">
								<div v-for="(pair, i) in bannerPairs" :key="`${copy}-${i}`" class="tags-group-icon-pair">
									<a
										v-for="item in pair"
										:key="item.link"
										class="tags-group-icon"
										:href="item.link"
										target="_blank"
										rel="noopener"
										:title="item.name"
									>
										<img :src="item.avatar" :alt="item.name" loading="lazy">
									</a>
								</div>
							</template>
						</div>
					</div>
				</div>
			</div>

			<div class="flink">
				<template v-for="group in friendLinkGroups" :key="group.className">
					<h2>{{ group.className }}</h2>
					<div class="flink-desc">{{ group.classDesc }}</div>

					<div v-if="group.style === 'img-link'" class="volantis-flink-list">
						<a
							v-for="item in group.links"
							:key="item.link"
							class="site-card"
							target="_blank"
							rel="noopener"
							:href="item.link"
						>
							<div class="img">
								<img :src="siteshotOf(item.link, item.siteshot)" :alt="item.name" loading="lazy">
							</div>
							<div class="info">
								<img :src="item.avatar" :alt="item.name" loading="lazy">
								<span class="title">{{ item.name }}</span>
								<span class="desc" :title="item.descr">{{ item.descr }}</span>
							</div>
						</a>
					</div>

					<div v-else class="site-card-group link-no-img">
						<a
							v-for="item in group.links"
							:key="item.link"
							class="site-card"
							target="_blank"
							rel="noopener"
							:href="item.link"
						>
							<div class="info">
								<img :src="item.avatar" :alt="item.name" loading="lazy">
								<span class="title">{{ item.name }}</span>
								<span class="desc" :title="item.descr">{{ item.descr }}</span>
							</div>
						</a>
					</div>
				</template>
			</div>

			<div id="flink-apply" class="flink-apply">
				<div class="addBtn">
					<button type="button" onclick="location.href='mailto:3227988255@qq.com'">
						<Icon name="tabler:circle-plus" class="add-btn-icon" />
						快速申请
					</button>
				</div>
				<div class="apply-note">
					1.建议原创文章大于6篇，且有一定的质量；2.一般需要拥有自己的域名而非github.io、eu.org、vercel.app等；
				</div>
				<pre class="apply-format"><code>```yml
- name: 莫言小筑
  link: https://www.myxz.top/
  siteshot: https://www.myxz.top/img/link/苏晓河.avif
  avatar: https://www.myxz.top/img/avatar.avif
  descr: 随风飘起 如同浮云
```</code></pre>
			</div>
		</div>
	</main>
</template>

<style scoped lang="scss">
@use '~/assets/css/breakpoints' as *;

// ============ 顶部 banner（安知鱼风格，flink_css.pug 复刻） ============
#flink-banners {
	display: flex;
	flex-direction: column;
	width: 100%;
	padding: 1.5rem;
	background: var(--ld-bg-card);
	border: var(--style-border);
	border-radius: 12px;
	box-shadow: var(--box-shadow-card);
	overflow: hidden;
	position: relative;
	transition: 0.3s;
	will-change: transform;
	animation: slide-in 0.6s 0.2s backwards;
}

.banner-top-box {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.flink-banners-title {
	.banners-title-small {
		margin-top: 8px;
		margin-bottom: 0.5rem;
		color: var(--c-text-2);
		font-size: 12px;
		line-height: 1;
	}

	.banners-title-big {
		margin-bottom: 8px;
		color: var(--c-text);
		font-size: 36px;
		line-height: 1;
		font-weight: 700;
	}
}

.banner-button-group {
	display: flex;

	.banner-button {
		display: flex;
		align-items: center;
		z-index: 1;
		padding: 8px 12px;
		border-radius: 12px;
		box-shadow: 0 3px 8px rgb(0 0 0 / 15%);
		background: var(--c-text);
		color: var(--ld-bg-card);
		font-weight: 700;
		cursor: pointer;
		transition: 0.3s;

		&:hover {
			background: var(--c-primary);
			color: #fff;
		}

		&.secondary {
			margin-right: 1rem;
			background: var(--c-bg-3);
			border: var(--style-border-always);
			color: var(--c-text-1);
			box-shadow: var(--box-shadow-card);

			&:hover {
				background: var(--c-primary);
				color: #fff;
			}
		}
	}
}

.banner-button-icon {
	margin-right: 8px;
	width: 1rem;
	height: 1rem;
}

// 头像滚动组（rowup 无缝循环）
#skills-tags-group-all {
	display: flex;
	margin-top: 1.5rem;
	transform: rotate(0);
	transition: 0.3s;
}

.tags-group-wrapper {
	display: flex;
	flex-wrap: nowrap;
	margin-top: 40px;
	animation: rowup 120s linear infinite;
}

.tags-group-icon-pair {
	display: flex;
	margin-left: 1rem;

	.tags-group-icon:nth-child(even) {
		margin-top: 1rem;
		transform: translateX(-60px);
	}
}

.tags-group-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 120px;
	height: 120px;
	border-radius: 50%;
	box-shadow: var(--box-shadow-card);

	img {
		min-width: 100%;
		min-height: 100%;
		width: 100%;
		height: 100%;
		margin: 0 !important;
		border-radius: 50%;
		object-fit: cover;
	}
}

@keyframes rowup {
	0% {
		transform: translateX(0);
	}

	100% {
		transform: translateX(-50%);
	}
}

@keyframes slide-in {
	0% {
		transform: translateY(-20px);
		opacity: 0;
	}

	100% {
		transform: translateY(0);
		opacity: 1;
	}
}

// ============ 分组卡片（.site-card 系列，Butterfly 原生样式复刻） ============
.flink {
	margin-bottom: 20px;

	h2 {
		margin-top: 0.6rem;
		margin-bottom: 0.6rem;
		color: var(--c-text);
	}
}

.flink-desc {
	margin: 0.2rem 0 0.5rem;
	color: var(--c-text-2);
}

.volantis-flink-list {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-start;
	align-items: stretch;
	margin: -8px;
}

.site-card {
	display: block;
	margin: 8px;
	width: calc(100% / 4 - 16px);
	height: 100%;
	line-height: 1.4;
	color: var(--c-text-1);

	&:hover {
		text-decoration: none;
	}

	.img {
		width: 100%;
		height: 150px;
		overflow: hidden;
		background: var(--c-bg-3);
		border-radius: 6px;
		box-shadow: 0 1px 2px 0 rgb(0 0 0 / 20%);
		transition: all 0.28s ease;

		img {
			width: 100%;
			height: 100%;
			pointer-events: none;
			object-fit: cover;
			transition: transform 2s ease;
		}
	}

	&:hover .img {
		box-shadow: 0 4px 8px 0 rgb(0 0 0 / 10%), 0 2px 4px 0 rgb(0 0 0 / 10%), 0 8px 16px 0 rgb(0 0 0 / 10%);

		img {
			transform: scale(1.1);
		}
	}

	.info {
		margin-top: 8px;

		img {
			float: left;
			width: 32px;
			height: 32px;
			margin-top: 2px;
			margin-right: 8px;
			border-radius: 16px;
			pointer-events: none;
		}

		span {
			display: block;
		}

		.title {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			overflow: hidden;
			-webkit-line-clamp: 1;
			color: var(--c-text-1);
			font-weight: 600;
			font-size: var(--global-font-size);
			transition: all 0.28s ease;
		}

		.desc {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			overflow: hidden;
			-webkit-line-clamp: 2;
			color: #888;
			font-size: var(--global-font-size);
			line-height: 1.2;
			word-wrap: break-word;
		}
	}

	&:hover .info .title {
		color: #ff5722;
	}
}

// 无截图卡片组（2025 分组）
.site-card-group.link-no-img {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-start;
	align-items: stretch;
	margin: -8px;

	.site-card {
		height: 69px;
		padding: 0 0.2em;
		overflow: hidden;
		background: var(--c-bg-a50);
		border: 1px solid var(--c-border);
		border-radius: 8px;
		transition: all 0.3s;

		.info {
			margin: 6px 5px 7px;

			img {
				width: 50px;
				height: 50px;
				margin: 3px 4px 0 0 !important;
				border-radius: 16px;
			}
		}
	}
}

// ============ 申请区（klink + note） ============
.flink-apply {
	margin-top: 24px;
}

.addBtn {
	display: flex;
	justify-content: center;
	flex-wrap: wrap;

	button {
		display: flex;
		align-items: center;
		margin: 5px auto;
		padding: 15px;
		color: var(--c-bg);
		background: var(--c-primary);
		border-radius: 40px;
		font-size: 1rem;
		transition: 0.2s;

		&:hover {
			color: var(--c-primary);
			background: var(--c-bg);
			border: 1px solid var(--c-primary);
		}
	}
}

.add-btn-icon {
	width: 1.3rem;
	height: 1.3rem;
	margin-right: 10px;
}

.apply-note {
	margin: 12px 0;
	padding: 12px 16px;
	background: var(--c-primary-soft);
	border-left: 5px solid var(--c-primary);
	border-radius: 8px;
	color: var(--c-text-1);
	line-height: 1.8;
}

.apply-format {
	margin: 0;
	padding: 16px;
	overflow-x: auto;
	background: var(--c-bg-2);
	border-radius: 8px;
	font-family: var(--font-monospace);
	font-size: 0.9em;
	line-height: var(--line-height-code);
}

@include below('mobile') {
	.banner-button-group {
		position: static;
		margin-top: 8px;
	}

	.banner-top-box {
		flex-wrap: wrap;
	}

	.tags-group-icon {
		width: 90px;
		height: 90px;
	}

	.site-card {
		width: calc(100% / 3 - 16px);

		.img {
			height: 120px;
		}
	}
}

@media (max-width: 500px) {
	.site-card {
		width: calc(100% / 2 - 16px);

		.img {
			height: 100px;
		}
	}
}
</style>
