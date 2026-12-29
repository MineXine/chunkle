<script setup lang="ts">
import blogConfig from '~~/blog.config'

const homeTop = blogConfig.homeTop

interface RandomPost {
	abbrlink: string | number
	title: string
	cover: string
	description: string
}

const posts = ref<RandomPost[]>([])
const groupRef = ref<HTMLElement>()

function pickRandom(arr: RandomPost[], num: number) {
	const total = arr.length
	const selected = new Set<RandomPost>()
	while (selected.size < num && selected.size < total)
		selected.add(arr[Math.floor(Math.random() * total)])
	return Array.from(selected)
}

async function loadPosts() {
	const cached = sessionStorage.getItem('postsInfo')
	if (cached) {
		posts.value = pickRandom(JSON.parse(cached), homeTop.randomCount)
		return
	}
	try {
		const res = await fetch(homeTop.randomUrl)
		const data: RandomPost[] = await res.json()
		sessionStorage.setItem('postsInfo', JSON.stringify(data))
		posts.value = pickRandom(data, homeTop.randomCount)
	}
	catch {}
}

onMounted(loadPosts)

// 左右箭头：滚到最左 / 最右
function scrollStart() {
	groupRef.value?.scrollTo({ left: 0, behavior: 'smooth' })
}

function scrollEnd() {
	groupRef.value?.scrollTo({ left: groupRef.value?.scrollWidth, behavior: 'smooth' })
}

// 滚轮横滚 + 箭头显隐（复刻原站 topPostScroll / toggleArrowVisibility）
function toggleArrowVisibility() {
	const xscroll = groupRef.value
	if (!xscroll) return
	const left = xscroll.querySelector<HTMLElement>('.left-arrow-tip')
	const right = xscroll.querySelector<HTMLElement>('.right-arrow-tip')
	if (!left || !right) return
	const diff = xscroll.scrollWidth - xscroll.scrollLeft - xscroll.clientWidth
	if (xscroll.scrollLeft === 0) {
		left.style.opacity = '0'
		left.style.zIndex = '-1'
		right.style.opacity = '1'
		right.style.zIndex = '1'
	}
	else if (diff <= 1) {
		right.style.opacity = '0'
		right.style.zIndex = '-1'
		left.style.opacity = '1'
		left.style.zIndex = '1'
	}
	else {
		left.style.opacity = '1'
		left.style.zIndex = '1'
		right.style.opacity = '1'
		right.style.zIndex = '1'
	}
}

function onWheel(e: WheelEvent) {
	if (!groupRef.value) return
	e.preventDefault()
	groupRef.value.scrollLeft += e.deltaY / 2
}

let scrollTimer: ReturnType<typeof setTimeout> | undefined

function onScroll() {
	if (scrollTimer) return
	scrollTimer = setTimeout(() => {
		scrollTimer = undefined
		toggleArrowVisibility()
	}, 100)
}

onMounted(() => {
	toggleArrowVisibility()
	groupRef.value?.addEventListener('wheel', onWheel, { passive: false })
	groupRef.value?.addEventListener('scroll', onScroll)
})

onBeforeUnmount(() => {
	groupRef.value?.removeEventListener('wheel', onWheel)
	groupRef.value?.removeEventListener('scroll', onScroll)
})
</script>

<template>
	<div class="home_top" id="home_top">
		<div class="home_top_group">
			<div ref="groupRef" class="homeTopGroup" id="homeTopGroup" style="overflow: scroll;scrollbar-width: none;">
				<div class="left-arrow-tip" @click="scrollStart"></div>
				<div class="right-arrow-tip" @click="scrollEnd"></div>
				<div class="category_group">
					<div v-for="c in homeTop.categories" :key="c.text" class="category_item">
						<a class="category_button" :href="c.href" :style="{ background: c.gradient }">
							<span class="category_button_text">{{ c.text }}</span>
							<i :class="c.icon"></i>
						</a>
					</div>
				</div>
				<div class="top_post_group">
					<div v-for="p in posts" :key="p.abbrlink" class="top_post_item">
						<div class="post_cover">
							<a :href="`/posts/${p.abbrlink}.html`" :title="p.title">
								<img class="post_bg entered loaded" :src="p.cover" :alt="p.title" data-no-lazy loading="eager">
								<div class="post_cover_info">
									<p class="post_cover_text">{{ p.description }}</p>
								</div>
							</a>
						</div>
						<div class="post_info" @click="navigateTo(`/posts/${p.abbrlink}.html`)">
							<a class="article-title" :href="`/posts/${p.abbrlink}.html`" :title="p.title">{{ p.title }}</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
