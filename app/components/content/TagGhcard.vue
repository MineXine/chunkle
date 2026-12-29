<script setup lang="ts">
import { toSafeHref } from '~~/shared/utils/safe-link'

/** 原站 {% ghcard path[, params] %} → a.ghcard > img */
const props = defineProps<{
	/** 用户名或 用户名/仓库 */
	path: string
	/** 附加的 github-readme-stats 参数，如 'theme=algolia' */
	params?: string
}>()

const API = 'https://github-readme-stats.vercel.app'

const isRepo = computed(() => props.path.includes('/'))

const imgSrc = computed(() => {
	const [owner, repo] = props.path.split('/')
	let url = isRepo.value
		? `${API}/api/pin/?username=${owner}&repo=${repo}`
		: `${API}/api/?username=${props.path}`
	for (const param of (props.params || '').split(',').map(s => s.trim()).filter(Boolean))
		url += `&${param}`
	if (!url.includes('&show_owner='))
		url += '&show_owner=true'
	return url
})

const href = computed(() => toSafeHref(`https://github.com/${props.path}`))
</script>

<template>
	<a class="ghcard" rel="external nofollow noopener noreferrer" target="_blank" :href="href"><img :src="imgSrc"></a>
</template>
