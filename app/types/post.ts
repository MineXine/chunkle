/** 文章卡片与列表页共用的文章条目契约（Content 查询返回字段的子集） */
export interface PostItem {
	title: string
	path: string
	description?: string
	cover?: string
	/** ISO 日期字符串 */
	date: string
	updated?: string
	categories: string[]
	tags: string[]
	sticky?: number
}
