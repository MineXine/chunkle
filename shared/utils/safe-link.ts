/**
 * hexo-safego 的链接改写规则：文章正文内的外链转 /go.html 安全跳转页。
 * 依据原站 hexo-safego 插件（_config.yml → hexo_safego）与 go.html 的解码逻辑实现。
 */
const WHITELIST_HOSTS = ['www.myxz.top']

/** 除 http(s) 外，原站还会改写这些协议的外链 */
const EXTERNAL_PROTOCOL = /^((http|https|thunder|qqdl|ed2k|Flashget|qbrowser|ftp|rtsp|mms):\/\/)/

/** 与原站 encodeSafeUrlParam 一致：UTF-8 字节 → base64 → base64url（去掉 padding） */
export function encodeSafeUrl(url: string): string {
	const bytes = new TextEncoder().encode(url)
	let binary = ''
	for (const byte of bytes)
		binary += String.fromCharCode(byte)
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** 需要安全跳转时返回 /go.html?u=...，否则原样返回 */
export function toSafeHref(href: string): string {
	if (!href || href.startsWith('/') || href.startsWith('#'))
		return href
	if (/^https?:\/\//i.test(href)) {
		try {
			const { hostname } = new URL(href)
			if (WHITELIST_HOSTS.some(domain => hostname.endsWith(domain)))
				return href
		}
		catch {
			return href
		}
	}
	else if (!EXTERNAL_PROTOCOL.test(href)) {
		return href
	}
	if (href.split('/').length < 3)
		return href
	return `/go.html?u=${encodeSafeUrl(href)}`
}

/** 外链（改写后）需要补 target/rel */
export function isSafeRedirect(href: string): boolean {
	return toSafeHref(href) !== href
}

type MinimarkNode = string | [string, Record<string, any>, ...MinimarkNode[]]

/**
 * 构建期改写 content body（minimark）里的外链，等价于原站 after_render:html 阶段的 safego 处理。
 */
export function rewriteSafeLinksInBody(body: any): void {
	const root = Array.isArray(body) ? body : body?.value
	if (!Array.isArray(root))
		return
	walk(root)
}

function walk(nodes: any[]): void {
	for (const node of nodes) {
		if (!Array.isArray(node))
			continue
		const [tag, props] = node as [string, Record<string, any> | undefined]
		if (tag === 'a' && props && typeof props.href === 'string' && props['data-fancybox'] === undefined) {
			const next = toSafeHref(props.href)
			if (next !== props.href) {
				props.href = next
				props.rel = 'external nofollow noopener noreferrer'
				props.target = '_blank'
			}
		}
		walk(node.slice(2))
	}
}
