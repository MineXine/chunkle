<script setup lang="ts">
const props = defineProps<{
	/** 卡片标题（原站 {% link %} 第 1 个参数） */
	title: string
	/** 站点名（原站第 2 个参数） */
	sitename: string
	/** 目标链接（原站第 3 个参数） */
	link: string
}>()

// 域名 → 头像，与原站 themes/sxiaohe/scripts/tag/link.js 保持一致
const avatarUrls: Record<string, string> = {
	'github.com': '/img/icon/github.webp',
	'gitee.com': '/img/icon/gitee.webp',
	'zhihu.com': '/img/icon/zhihu.webp',
}

const whitelistDomains = [
	'www.sxiaohe.top',
	'blog.liushen.fun',
	'www.fomal.cc',
	'www.qcqx.cn',
	'qcqx.cn',
	'blog.yaria.top',
]

function getRootDomain(url: string): string {
	try {
		const parts = new URL(url).hostname.split('.').reverse()
		return parts.length > 1 ? `${parts[1]}.${parts[0]}` : parts[0]
	}
	catch {
		return ''
	}
}

const avatar = computed(() => {
	const root = getRootDomain(props.link)
	for (const domain in avatarUrls) {
		if (root.endsWith(domain))
			return avatarUrls[domain]
	}
	return '/img/icon/link.webp'
})

const tips = computed(() =>
	whitelistDomains.some(domain => getRootDomain(props.link).endsWith(domain))
		? '✅来自本站，本站可确保其安全性，请放心点击跳转'
		: '🪧引用站外地址，不保证站点的可用性和安全性',
)

// 与原站 go.html 的 decodeSafeUrlParam 对应：base64url、去除 padding
const href = computed(() => {
	const bytes = new TextEncoder().encode(props.link)
	let binary = ''
	for (const byte of bytes)
		binary += String.fromCharCode(byte)
	const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
	return `/go.html?u=${encoded}`
})
</script>

<template>
	<div class="liushen-tag-link">
		<a class="tag-Link" target="_blank" :href="href" rel="external nofollow noopener noreferrer">
			<div class="tag-link-tips">{{ tips }}</div>
			<div class="tag-link-bottom">
				<div class="tag-link-left" :style="{ backgroundImage: `url(${avatar})` }" />
				<div class="tag-link-right">
					<div class="tag-link-title">{{ title }}</div>
					<div class="tag-link-sitename">{{ sitename }}</div>
				</div>
				<i class="fa-solid fa-angle-right" />
			</div>
		</a>
	</div>
</template>
