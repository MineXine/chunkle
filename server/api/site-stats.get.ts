const CJK = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/g

function collectText(node: unknown, out: string[]) {
	if (!node || typeof node !== 'object')
		return
	const item = node as { type?: string, value?: unknown, children?: unknown[] }
	if (item.type === 'text' && typeof item.value === 'string')
		out.push(item.value)
	if (Array.isArray(item.children))
		for (const child of item.children) collectText(child, out)
}

/** Hexo totalcount 口径：CJK 字符逐字计 1，其余按空白分词计 1 */
function countWords(body: unknown): number {
	const texts: string[] = []
	collectText(body, texts)
	const text = texts.join('')
	const cjk = text.match(CJK)?.length ?? 0
	const latin = text.replace(CJK, ' ').split(/\s+/).filter(Boolean).length
	return cjk + latin
}

export default defineEventHandler(async (event) => {
	const posts = await queryCollection(event, 'posts').select('body').all()
	const wordCount = posts.reduce((sum, post) => sum + countWords(post.body), 0)
	return {
		/** 全站总字数 */
		wordCount,
		/** 最后更新时间：构建（SSG 预渲染）时刻 */
		lastPushDate: new Date().toISOString().slice(0, 10),
	}
})
