export interface NamedCount {
	name: string
	count: number
}

export interface SiteStats {
	postCount: number
	tagCount: number
	categoryCount: number
	/** 标签计数，按名称码点升序（与 Hexo tagcloud 输出序一致） */
	tagCounts: NamedCount[]
	/** 分类计数，按计数降序 */
	categoryCounts: NamedCount[]
	/** 年份归档计数，按年份倒序 */
	yearCounts: NamedCount[]
}

/**
 * 全站聚合统计（文章/标签/分类/年份），供侧栏作者卡与各 widget 共用。
 * 轻字段查询（不含正文），payload 可安全下发。
 */
export function useSiteStats() {
	return useAsyncData('site-stats', async (): Promise<SiteStats> => {
		const posts = await queryCollection('posts')
			.select('date', 'tags', 'categories')
			.all()

		const tags = new Map<string, number>()
		const categories = new Map<string, number>()
		const years = new Map<string, number>()

		for (const post of posts) {
			for (const tag of post.tags ?? []) tags.set(tag, (tags.get(tag) ?? 0) + 1)
			for (const category of post.categories ?? []) categories.set(category, (categories.get(category) ?? 0) + 1)
			const year = post.date.slice(0, 4)
			years.set(year, (years.get(year) ?? 0) + 1)
		}

		const toList = (map: Map<string, number>) => [...map].map(([name, count]) => ({ name, count }))

		return {
			postCount: posts.length,
			tagCount: tags.size,
			categoryCount: categories.size,
			tagCounts: toList(tags).sort((a, b) => (a.name < b.name ? -1 : 1)),
			categoryCounts: toList(categories).sort((a, b) => b.count - a.count),
			yearCounts: toList(years).sort((a, b) => (a.name > b.name ? -1 : 1)),
		}
	})
}
