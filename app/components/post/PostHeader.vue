<script setup lang="ts">
import type { PostItem } from '~/types/post'

const props = defineProps<{
	post: PostItem
	/** 字数总计（优先取原站产物快照，缺失时回退正文统计；万字以上为「1.5w」形态） */
	wordCount?: number | string
	/** 阅读时长（分钟） */
	readingMinutes?: number
}>()

const cover = computed(() => props.post.cover || '/img/404.jpg')

// 原站 meta 时间文案为 Asia/Shanghai 墙钟时间
const pad = (n: number) => String(n).padStart(2, '0')
function cnParts(iso?: string) {
	if (!iso)
		return null
	const d = new Date(iso)
	if (Number.isNaN(d.getTime()))
		return null
	const t = new Date(d.getTime() + 8 * 3600 * 1000)
	return {
		date: `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`,
		time: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())}`,
	}
}

// 原站 time[datetime] 为 date_xml 的 UTC ISO 形式
function xmlDate(iso?: string) {
	if (!iso)
		return undefined
	const d = new Date(iso)
	return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

const created = computed(() => cnParts(props.post.date))
const updated = computed(() => cnParts(props.post.updated))

// 原站 page.tags 按标签名排序输出
const tags = computed(() => [...props.post.tags].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)))

const catHref = (name: string) => `/categories/${encodeURIComponent(name)}/`
const tagHref = (name: string) => `/tags/${encodeURIComponent(name)}/`

// 原站把这两段样式直接内联在 #post-info 里（pug 的 style. 块）。
// Vue 模板文本会对 `>` 做实体转义，而 <style> 内不解码实体，故用 v-html 原样注入。
const postInfoCss = `
/* 移动端文章信息美化 */
#post-info #post-meta .post-meta-icon, #post-info #post-meta .post-meta-label {
  margin-right: 4px;
}
@media screen and (max-width: 768px) {
  #post>#post-info {
    text-align: center;
    padding: 30px 8px;
    height: fit-content;
  }
  #post>#post-info .post-title {
    font-size: 29px !important;
    padding: 0 10px;
  }
  #post-info .iconfont {
    display: none;
  }
  #post-info #post-meta>.meta-firstline, #post-info #post-meta>.meta-secondline {
    display: inline;
  }
  #post-info #post-meta {
    font-size: 94%;
  }
  #post-info #post-meta-top .post-categories {
    position: absolute;
    left: 10px;
    top: 0;
    background-color: #49b0f5b9;
    padding: 0 10px;
    display: -webkit-box;
    display: -moz-box;
    display: -webkit-flex;
    display: -ms-flexbox;
    display: box;
    display: flex;
    -webkit-box-align: center;
    -moz-box-align: center;
    -o-box-align: center;
    -ms-flex-align: center;
    -webkit-align-items: center;
    align-items: center;
    border-radius: 0 0 10px 10px;
  }
}
`

const secondlineCss = `
/* 字数统计消失修复 */
@media screen and (min-width: 768px) {
  #post-info #post-meta>.meta-secondline>span:first-child {
    display: flex!important;
  }
}
`
</script>

<template>
	<div id="post-info" :data-cover="cover" :style="{ backgroundImage: `url(${cover})` }">
		<style v-html="postInfoCss" />
		<div id="post-meta-top">
			<span v-if="post.categories.length" class="post-categories">
				<i class="iconfont icon-fenlei fa-fw post-meta-icon" />
				<a
					v-for="cat in post.categories"
					:key="cat"
					class="post-meta-categories"
					:href="catHref(cat)"
				>{{ cat }}</a>
			</span>
			<span v-for="tag in tags" :key="tag" class="post-meta-tags">
				<a class="post-meta-tags" :href="tagHref(tag)">{{ tag }}</a>
			</span>
		</div>

		<h1 class="post-title">{{ post.title }}</h1>

		<div id="post-meta">
			<div class="meta-firstline">
				<span class="post-meta-date">
					<i class="iconfont icon-shalou fa-fw post-meta-icon" />
					<span class="post-meta-label">发表于</span>
					<time
						v-if="created"
						class="post-meta-date-created"
						:datetime="xmlDate(post.date)"
						:title="`发表于 ${created.date} ${created.time}`"
					>{{ created.date }}</time>
				</span>
				<span v-if="updated" class="post-meta-date">
					<i class="iconfont icon-gengxin fa-fw post-meta-icon" />
					<span class="post-meta-label">更新于</span>
					<time
						class="post-meta-date-updated"
						:datetime="xmlDate(post.updated)"
						:title="`更新于 ${updated.date} ${updated.time}`"
					>{{ updated.date }}</time>
				</span>
			</div>
			<div class="meta-secondline">
				<style v-html="secondlineCss" />
				<span class="post-meta-wordcount">
					<i class="iconfont icon-tongji1 fa-fw post-meta-icon" />
					<span class="post-meta-label">字数总计:</span>
					<span class="word-count">{{ wordCount ?? 0 }}</span>
				</span>
				<span class="post-meta-wordcount">
					<i class="iconfont icon-tubiaozhizuomoban- fa-fw post-meta-icon" />
					<span class="post-meta-label">阅读时长:</span>
					<span>{{ readingMinutes ?? 0 }}分钟</span>
				</span>
			</div>
		</div>
	</div>
</template>
