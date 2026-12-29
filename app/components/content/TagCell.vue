<script setup lang="ts">
import { isSafeRedirect, toSafeHref } from '~~/shared/utils/safe-link'

/** 原站 {% cell text, url, icon|img %} → a.button */
const props = defineProps<{
	text: string
	url?: string
	/** FontAwesome 类名（第三个参数含 ' fa-' 时按图标处理） */
	icon?: string
	/** 图片地址（第三个参数不是图标类名时） */
	img?: string
}>()

const DEFAULT_IMG = 'https://unpkg.zhimg.com/hexo-butterfly-tag-plugins-plus@latest/lib/assets/default.svg'

const href = computed(() => (props.url ? toSafeHref(props.url) : undefined))
const external = computed(() => (props.url ? isSafeRedirect(props.url) : false))
const image = computed(() => props.img || DEFAULT_IMG)
</script>

<template>
	<a
		class="button"
		:href="href"
		:title="text"
		:target="external ? '_blank' : undefined"
		:rel="external ? 'external nofollow noopener noreferrer' : undefined"
	><i v-if="icon" :class="icon" /><img v-else :src="image">{{ text }}</a>
</template>
