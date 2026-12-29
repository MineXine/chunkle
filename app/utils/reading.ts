/** 统计正文词数：CJK 字符按字计，其余按空白分隔的词计（近似 hexo-wordcount） */
export function countWords(text: string): number {
	if (!text)
		return 0
	const cjk = (text.match(/[\u4E00-\u9FFF]/g) || []).length
	const latin = (text.replace(/[\u4E00-\u9FFF]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length
	return cjk + latin
}

/** 阅读时长（分钟）：按 300 字/分钟向上取整，最少 1 分钟 */
export function readingMinutes(words: number): number {
	return Math.max(1, Math.ceil(words / 300))
}
