import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

/** 文章集合 schema：Hexo 迁移后的 front-matter 契约 */
export interface PostSchema {
	title: string
	description?: string
	/** ISO 日期字符串，如 2025-03-01T10:00:00+08:00 */
	date: string
	updated?: string
	/** 封面图 URL */
	cover?: string
	categories: string[]
	tags: string[]
	/** Hexo abbrlink，路由 /posts/{abbrlink}.html 依赖它；本站存在字符串形态（如 jsdmirror） */
	abbrlink: number | string
	/** Butterfly 置顶权重，public 置顶文为 1 */
	sticky?: number
	draft: boolean
	/** 原始 Markdown 正文（Nuxt Content 特殊字段，仅在 schema 声明后返回），用于字数统计 */
	rawbody?: string
}

const abbrlinkSchema = z.union([z.number(), z.string()])

const postSchema = z.object({
	title: z.string(),
	description: z.string().default(''),
	date: z.string(),
	updated: z.string().optional(),
	cover: z.string().optional(),
	categories: z.array(z.string()).default([]),
	tags: z.array(z.string()).default([]),
	abbrlink: abbrlinkSchema,
	sticky: z.number().optional(),
	draft: z.boolean().default(false),
	rawbody: z.string().optional(),
}) satisfies z.ZodType<PostSchema>

export default defineContentConfig({
	collections: {
		posts: defineCollection({
			source: 'posts/**/*.md',
			type: 'page',
			schema: postSchema,
		}),
	},
})
