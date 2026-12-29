<script setup lang="ts">
import blogConfig from '~~/blog.config'

const appConfig = useAppConfig()
const footer = computed(() => appConfig.footer)

const year = new Date().getFullYear()
const timeDate = ref('')
const times = ref('')

const established = blogConfig.timeEstablished.split('-').map(Number)

// 原站页脚建站计时（桌面端每分钟刷新）
function createtime() {
	const now = new Date()
	const grt = new Date(established[0], established[1] - 1, established[2])
	now.setTime(now.getTime() + 1000)
	const days = (now.getTime() - grt.getTime()) / 1000 / 60 / 60 / 24
	const dnum = Math.floor(days)
	const hours = (now.getTime() - grt.getTime()) / 1000 / 60 / 60 - 24 * dnum
	let hnum = Math.floor(hours)
	if (String(hnum).length === 1) hnum = `0${hnum}`
	const minutes = (now.getTime() - grt.getTime()) / 1000 / 60 - 24 * 60 * dnum - 60 * hnum
	let mnum = Math.floor(minutes)
	if (String(mnum).length === 1) mnum = `0${mnum}`
	timeDate.value = `自 ${established[0]}-${established[1]}-${established[2]} 建站以来，小站已苟活 ${dnum} 天 `
	times.value = `${hnum} 时 ${mnum} 分 ( =•ω•= )m`
}

onMounted(() => {
	if (navigator.userAgent.match(/(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i))
		return
	createtime()
	setInterval(createtime, 1000 * 60)
})

function goTop() {
	const btf = (window as any).btf
	if (btf?.scrollToDest) btf.scrollToDest(0, 500)
	else window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
	<footer id="footer" style="background: rgba(0, 0, 0, 0);">
		<div id="footer-wrap">
			<div class="js-pjax"></div>
			<div id="footer_icon">
				<div class="icon_left">
					<template v-for="item in footer.iconGroups[0]" :key="item.label">
						<a
							v-if="item.external"
							class="icon_link"
							:href="item.to"
							rel="noopener external nofollow"
							:title="item.label"
							target="_blank"
						><i :class="item.icon"></i></a>
						<a v-else class="icon_link" :href="item.to" :title="item.label"><i :class="item.icon"></i></a>
					</template>
				</div>
				<img
					class="footer_logo"
					loading="lazy"
					src="/img/avatar.avif"
					title="返回顶部"
					@click="goTop"
				>
				<div class="icon_left">
					<template v-for="item in footer.iconGroups[1]" :key="item.label">
						<a
							v-if="item.external"
							class="icon_link"
							:href="item.to"
							rel="noopener external nofollow"
							:title="item.label"
							target="_blank"
						><i :class="item.icon"></i></a>
						<a v-else class="icon_link" :href="item.to" :title="item.label"><i :class="item.icon"></i></a>
					</template>
				</div>
			</div>
			<div class="copyright">&copy;{{ footer.startYear }} - {{ year }} By {{ blogConfig.author.name }}</div>
			<div class="footer_custom_text">{{ footer.lines[0] }}</div>
			<div class="footer-banner-time">
				<span id="timeDate">{{ timeDate }}</span>
				<span id="times">{{ times }}</span>
			</div>
		</div>
	</footer>
</template>
