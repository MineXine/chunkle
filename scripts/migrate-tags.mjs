/**
 * 将文章正文中的 Hexo 外挂标签语法批量转换为 Nuxt MDC 写法。
 * - 保护代码围栏与行内代码，避免误转换示例源码
 * - 无 markdown 内容的叶子标签 → 组件块 / 行内 HTML
 * - 含 markdown 内容的容器标签（note/tip/folding/tabs/timeline/btns/sitegroup/videos/gallery/poem）→ MDC 块组件
 *
 * 用法：
 *   node scripts/migrate-tags.mjs            # 处理全部含标签文章并写回
 *   node scripts/migrate-tags.mjs --dry      # 只输出预览到 content/.preview/
 *   node scripts/migrate-tags.mjs <file...>  # 处理指定文件
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const ROOT = path.resolve(import.meta.dirname, '..')
const POSTS = path.join(ROOT, 'content/posts')
const DRY = process.argv.includes('--dry')

/* ---------- 标签集合 ---------- */
// 纯行内文本标签：始终输出原始 HTML（避免 MDC 行内组件被中文标点截断 / 相邻组件失效）
const RAW_LEAF = new Set(['u', 'emp', 'wavy', 'del', 'kbd', 'psw', 'span', 'p', 'icon', 'inlineimage'])
// 无 markdown 内容的组件叶子：独立成行 → 块组件；行内 → 行内组件
const COMP_LEAF = new Set(['bdage', 'ghcard', 'cell', 'site', 'image', 'audio', 'video', 'galleryGroup', 'link'])
// 含 markdown 的容器标签
const BLOCK = {
	note: 'endnote',
	subnote: 'endnote',
	tip: 'endtip',
	folding: 'endfolding',
	tabs: 'endtabs',
	subtabs: 'endtabs',
	subsubtabs: 'endtabs',
	timeline: 'endtimeline',
	btns: 'endbtns',
	sitegroup: 'endsitegroup',
	videos: 'endvideos',
	gallery: 'endgallery',
	poem: 'endpoem',
}

/* ---------- 工具 ---------- */
const esc = v => String(v ?? '').trim().replace(/"/g, '\'')
function attr(name, value) {
	const v = String(value ?? '').trim()
	return v ? ` ${name}="${esc(v)}"` : ''
}

/* ---------- 代码保护 ---------- */
function protect(text) {
	const store = []
	const put = s => `\u0000P${store.push(s) - 1}\u0000`
	// 1) 围栏代码块：按行扫描，整块（含首尾围栏行）占位
	const lines = text.split('\n')
	const out = []
	let i = 0
	while (i < lines.length) {
		const m = lines[i].match(/^(\s*)(`{3,}|~{3,})/)
		if (m) {
			const marker = m[2][0]
			const len = m[2].length
			let closeIdx = -1
			for (let j = i + 1; j < lines.length; j++) {
				const cm = lines[j].match(/^\s*(`{3,}|~{3,})\s*$/)
				if (cm && cm[1][0] === marker && cm[1].length >= len) {
					closeIdx = j
					break
				}
			}
			if (closeIdx !== -1) {
				out.push(put(lines.slice(i, closeIdx + 1).join('\n')))
				i = closeIdx + 1
				continue
			}
		}
		out.push(lines[i])
		i++
	}
	// 2) 行内代码 `...`
	const text2 = out.join('\n').replace(/`[^`\n]*`/g, m => put(m))
	return {
		text: text2,
		restore: s => s.replace(/\u0000P(\d+)\u0000/g, (_, idx) => store[Number(idx)]),
	}
}

/* ---------- 叶子标签 → HTML / 组件 ---------- */
function leafToRaw(name, args) {
	const a = args.trim()
	switch (name) {
		case 'u': case 'emp': case 'wavy': case 'del': case 'kbd': case 'psw':
			return `<${name}>${a.split(/\s+/).join(' ')}</${name}>`
		case 'span': {
			const parts = a.split(',')
			const mods = (parts[0] || '').trim()
			const text = (parts[1] || '').trim()
			return `<span class="p ${mods}">${text}</span>`
		}
		case 'p': {
			const parts = a.split(',')
			const mods = (parts[0] || '').trim()
			const text = (parts[1] || '').trim()
			return `<p class="p ${mods}">${text}</p>`
		}
		case 'icon': {
			const parts = a.split(',')
			const name2 = (parts[0] || '').trim()
			const size = (parts[1] || '').trim() || '1'
			return `<svg class="icon" style="width:${size}em; height:${size}em" aria-hidden="true"><use xlink:href="#${name2}"></use></svg>`
		}
		case 'inlineimage': {
			const parts = a.split(',')
			const url = (parts[0] || '').trim()
			let style = 'height:1.5em'
			for (let i = 1; i < parts.length; i++) {
				const t = parts[i].trim()
				if (t.includes('height='))
					style = `height:${t.substring(7).trim()};`
			}
			return `<img no-lazy class="inline" src="${url}" style="${style}">`
		}
	}
	return null
}

// 返回 { inline, block } 两种形态（block 用于独立成行）
function leafToComponent(name, args) {
	const a = args.trim()
	switch (name) {
		case 'bdage': {
			const seg = a.split('||')
			const base = seg[0] ? seg[0].split(',') : []
			const right = (base[0] || '').trim()
			const left = (base[1] || '').trim()
			const logo = (base[2] || '').trim()
			const msg = seg[1] ? seg[1].split(',') : []
			const color = (msg[0] || '').trim()
			const link = (msg[1] || '').trim()
			const title = (msg[2] || '').trim()
			const option = (seg[2] || '').trim()
			const props = `{right="${esc(right)}" left="${esc(left)}"${attr('logo', logo)}${attr('color', color)}${attr('link', link)}${attr('title', title)}${attr('option', option)}}`
			return { tag: 'tag-bdage', props }
		}
		case 'ghcard': {
			const parts = a.split(',')
			const p = (parts[0] || '').trim()
			const params = parts.slice(1).map(s => s.trim()).filter(Boolean).join(',')
			return { tag: 'tag-ghcard', props: `{path="${esc(p)}"${attr('params', params)}}` }
		}
		case 'cell': {
			const parts = a.split(',')
			const text = (parts[0] || '').trim()
			const url = (parts[1] || '').trim()
			const third = (parts[2] || '').trim()
			let icon = ''
			let img = ''
			if (third) {
				if (third.includes(' fa-'))
					icon = third
				else
					img = third
			}
			return { tag: 'tag-cell', props: `{text="${esc(text)}"${attr('url', url)}${attr('icon', icon)}${attr('img', img)}}` }
		}
		case 'site': {
			const parts = a.split(',')
			const title = (parts[0] || '').trim()
			let url = ''
			let screenshot = ''
			let avatar = ''
			let description = ''
			for (let i = 1; i < parts.length; i++) {
				const t = parts[i].trim()
				if (t.includes('url='))
					url = t.substring(4)
				else if (t.includes('screenshot='))
					screenshot = t.substring(11)
				else if (t.includes('avatar='))
					avatar = t.substring(7)
				else if (t.includes('description='))
					description = t.substring(12)
			}
			return { tag: 'tag-site', props: `{title="${esc(title)}"${attr('url', url)}${attr('screenshot', screenshot)}${attr('avatar', avatar)}${attr('description', description)}}` }
		}
		case 'image': {
			const parts = a.split(',')
			const url = (parts[0] || '').trim()
			let alt = ''
			let width = ''
			let height = ''
			let bg = ''
			for (let i = 1; i < parts.length; i++) {
				const t = parts[i].trim()
				if (t.includes('alt='))
					alt = t.substring(4)
				else if (t.includes('width='))
					width = t.substring(6)
				else if (t.includes('height='))
					height = t.substring(7)
				else if (t.includes('bg='))
					bg = t.substring(3)
			}
			return { tag: 'tag-image', props: `{src="${esc(url)}"${attr('alt', alt)}${attr('width', width)}${attr('height', height)}${attr('bg', bg)}}` }
		}
		case 'audio': {
			return { tag: 'tag-audio', props: `{src="${esc((a.split(',')[0] || '').trim())}"}` }
		}
		case 'video': {
			return { tag: 'tag-video', props: `{src="${esc((a.split(',')[0] || '').trim())}"}` }
		}
		case 'galleryGroup': {
			const parts = a.split(/\s+/)
			const name = (parts[0] || '').trim()
			const desc = (parts[1] || '').trim()
			const url = (parts[2] || '').replace(/^['"]|['"]$/g, '').trim()
			const img = (parts[3] || '').replace(/^['"]|['"]$/g, '').trim()
			return { tag: 'tag-gallery-group', props: `{name="${esc(name)}"${attr('desc', desc)}${attr('url', url)}${attr('img', img)}}` }
		}
		case 'link': {
			const parts = a.split(',')
			const title = (parts[0] || '').trim()
			const sitename = (parts[1] || '').trim()
			const link = (parts[2] || '').trim()
			return { tag: 'tag-link', props: `{title="${esc(title)}"${attr('sitename', sitename)}${attr('link', link)}}`, blockOnly: true }
		}
	}
	return null
}

// 独立成行的 checkbox / radio（文本为 markdown 参数）
function checkboxToBlock(name, args) {
	const parts = args.trim().split(',')
	let mods = ''
	let text = ''
	if (parts.length > 1) {
		mods = (parts[0] || '').trim()
		text = (parts[1] || '').trim()
	}
	else {
		text = (parts[0] || '').trim()
	}
	const checked = mods.includes('checked')
	const props = [mods ? `mods="${esc(mods)}"` : '', checked ? 'checked' : ''].filter(Boolean).join(' ')
	return `::tag-${name}${props ? `{${props}}` : ''}\n${text}\n::`
}

/* ---------- 逐行处理叶子标签 ---------- */
const LEAF_RE = /\{%\s*([a-zA-Z0-9_]+)([^\n]*?)%\}/g

function convertLeaves(text) {
	const lines = text.split('\n')
	const out = lines.map((line) => {
		// 收集本行的叶子标签匹配
		const matches = [...line.matchAll(LEAF_RE)].filter(m => RAW_LEAF.has(m[1]) || COMP_LEAF.has(m[1]) || m[1] === 'checkbox' || m[1] === 'radio')
		if (!matches.length)
			return line
		// 判断是否“独立成行”（整行只有这些叶子标签与空白）
		let stripped = line
		for (const m of matches)
			stripped = stripped.replace(m[0], '')
		const standalone = stripped.trim() === ''

		if (standalone) {
			// 整行仅由叶子标签组成：若全部是纯行内标签，则保持同一行相邻输出
			if (matches.every(m => RAW_LEAF.has(m[1])))
				return matches.map(m => leafToRaw(m[1], m[2])).join('')
			const blocks = []
			for (const m of matches) {
				const name = m[1]
				const args = m[2]
				if (name === 'checkbox' || name === 'radio') {
					blocks.push(checkboxToBlock(name, args))
					continue
				}
				if (RAW_LEAF.has(name)) {
					blocks.push(leafToRaw(name, args))
					continue
				}
				const c = leafToComponent(name, args)
				if (c)
					blocks.push(`::${c.tag}${c.props}\n::`)
				else
					blocks.push(m[0])
			}
			return blocks.join('\n')
		}
		// 行内：逐个替换
		return line.replace(LEAF_RE, (whole, name, args) => {
			if (RAW_LEAF.has(name))
				return leafToRaw(name, args) ?? whole
			if (COMP_LEAF.has(name)) {
				const c = leafToComponent(name, args)
				if (c)
					return `:${c.tag}${c.props}`
			}
			if (name === 'checkbox' || name === 'radio')
				return checkboxToBlock(name, args)
			return whole
		})
	})
	return out.join('\n')
}

/* ---------- 容器标签解析 ---------- */
const TOK_RE = /\{%\s*(\/?)\s*([a-zA-Z0-9_]+)([^\n]*?)%\}|<!--\s*(tab|endtab|timeline|endtimeline)\b([^\n]*?)-->/g

function tokenize(text) {
	const tokens = []
	let last = 0
	for (const m of text.matchAll(TOK_RE)) {
		if (m.index > last)
			tokens.push({ kind: 'text', raw: text.slice(last, m.index) })
		if (m[4]) {
			// HTML 注释标记
			const marker = m[4]
			if (marker === 'endtab')
				tokens.push({ kind: 'tabclose', raw: m[0] })
			else if (marker === 'endtimeline')
				tokens.push({ kind: 'tlineclose', raw: m[0] })
			else
				tokens.push({ kind: marker === 'tab' ? 'tabopen' : 'tlineopen', caption: (m[5] || '').trim(), raw: m[0] })
		}
		else {
			const slash = m[1] === '/'
			// Hexo 结束标签写作 {% endnote %}（无斜杠），按前缀识别为 close
			const isEnd = slash || /^end[a-z]/.test(m[2])
			tokens.push({ kind: isEnd ? 'close' : 'open', name: m[2], args: (m[3] || '').trim(), raw: m[0] })
		}
		last = m.index + m[0].length
	}
	if (last < text.length)
		tokens.push({ kind: 'text', raw: text.slice(last) })
	return tokens
}

function buildNote(args) {
	const a = args.trim() ? args.trim().split(/\s+/) : []
	const last = a[a.length - 1]
	if (!['flat', 'modern', 'simple', 'disabled'].includes(last))
		a.push('flat')
	let icon = ''
	const ic = a[a.length - 2]
	if (ic && ic.startsWith('fa')) {
		icon = ic
		a[a.length - 2] = 'icon-padding'
	}
	const cls = a.join(' ')
	return `::tag-note{${cls ? `cls="${esc(cls)}"` : ''}${attr('icon', icon)}}`
}

function buildFolding(args) {
	const parts = args.split(',')
	let style = ''
	let title = ''
	if (parts.length > 1) {
		style = (parts[0] || '').trim()
		title = (parts[1] || '').trim()
	}
	else if (parts.length > 0) {
		title = (parts[0] || '').trim()
	}
	const toks = style.split(/\s+/).filter(Boolean)
	const open = toks.includes('open')
	const color = toks.find(t => t !== 'open') || ''
	return { head: `::tag-folding{${`title="${esc(title)}"`}${attr('color', color)}${open ? ' open' : ''}}` }
}

function buildWrapper(name, args, inner) {
	switch (name) {
		case 'note':
		case 'subnote':
			return `${buildNote(args)}\n${inner}\n::`
		case 'tip':
			return `::tag-tip{${args ? `kind="${esc(args)}"` : ''}}\n${inner}\n::`
		case 'folding':
			return `${buildFolding(args).head}\n${inner}\n::`
		case 'btns':
			return `::tag-btns${args ? `{mods="${esc(args)}"}` : ''}\n${inner}\n::`
		case 'sitegroup':
			return `::tag-site-group${args ? `{title="${esc(args)}"}` : ''}\n${inner}\n::`
		case 'videos': {
			const parts = args.split(',')
			const mods = (parts[0] || '').trim()
			const col = (parts[1] || '').trim()
			const props = [mods ? `mods="${esc(mods)}"` : '', col ? `cols="${esc(col)}"` : ''].filter(Boolean).join(' ')
			return `::tag-videos${props ? `{${props}}` : ''}\n${inner}\n::`
		}
		case 'gallery':
			return `::tag-gallery\n${inner}\n::`
		case 'poem': {
			const parts = args.split(',')
			const title = (parts[0] || '').trim()
			const author = (parts[1] || '').trim()
			return `::tag-poem{title="${esc(title)}"${attr('author', author)}}\n${inner}\n::`
		}
	}
	return null
}

function render(tokens, i, stopName) {
	let out = ''
	while (i < tokens.length) {
		const t = tokens[i]
		if (t.kind === 'close' && t.name === stopName)
			return { out, next: i + 1, stopped: true }
		if (t.kind === 'close') {
			out += t.raw
			i++
			continue
		}
		if (t.kind === 'open') {
			const name = t.name.toLowerCase()
			if (BLOCK[name]) {
				if (name === 'tabs' || name === 'subtabs' || name === 'subsubtabs') {
					const r = renderTabs(tokens, i, t)
					out += r.out
					i = r.next
					continue
				}
				if (name === 'timeline') {
					const r = renderTimeline(tokens, i, t)
					out += r.out
					i = r.next
					continue
				}
				const endName = BLOCK[name]
				const inner = render(tokens, i + 1, endName)
				const built = buildWrapper(name, t.args, inner.out)
				if (built != null) {
					out += built
					i = inner.stopped ? inner.next : tokens.length
					continue
				}
			}
			out += t.raw
			i++
			continue
		}
		// text / tab / timeline 标记（非 tabs/timeline 上下文中原样输出）
		out += t.raw
		i++
	}
	return { out, next: i, stopped: false }
}

function renderTabs(tokens, i, openTok) {
	const argsParts = (openTok.args || '').split(',')
	const tabName = (argsParts[0] || '').trim()
	const activeNum = Number((argsParts[1] || '').trim()) || 0
	const segs = []
	let cur = null
	let j = i + 1
	while (j < tokens.length) {
		const u = tokens[j]
		if (u.kind === 'close' && (u.name === 'endtabs' || u.name === 'endsubtabs'))
			break
		if (u.kind === 'tabopen') {
			cur = { caption: u.caption || '', toks: [] }
			segs.push(cur)
			j++
			continue
		}
		if (u.kind === 'tabclose') {
			cur = null
			j++
			continue
		}
		if (cur)
			cur.toks.push(u)
		j++
	}
	let nav = ''
	let content = ''
	segs.forEach((seg, idx) => {
		const id = idx + 1
		const href = `${tabName} ${id}`.toLowerCase().split(' ').join('-')
		const parts = seg.caption.split('@')
		let cap = (parts[0] || '').trim()
		const icon = (parts[1] || '').trim()
		if (!cap && !icon)
			cap = `${tabName} ${id}`
		const active = (activeNum > 0 && activeNum === id) || (activeNum === 0 && id === 1)
		const navLabel = icon ? `${cap}` : cap
		nav += `::tag-tab-nav{href="${href}" title="${esc(navLabel)}"${active ? ' active' : ''}}\n::\n`
		const body = render(seg.toks, 0, null).out
		content += `::tag-tab{id="${href}"${active ? ' active' : ''}}\n${body}\n::\n`
	})
	const out = `::tag-tabs{name="${esc(tabName)}"}\n#nav\n${nav}#default\n${content}::\n`
	return { out, next: j + 1 }
}

function renderTimeline(tokens, i, openTok) {
	const args = (openTok.args || '').split(',')
	const headline = args.length ? (args[0] || '').trim() : ''
	const color = args.length ? (args[1] || '').trim() : ''
	const segs = []
	let cur = null
	let j = i + 1
	while (j < tokens.length) {
		const u = tokens[j]
		if (u.kind === 'close' && u.name === 'endtimeline')
			break
		if (u.kind === 'tlineopen') {
			cur = { cap: u.caption || '', toks: [] }
			segs.push(cur)
			j++
			continue
		}
		if (u.kind === 'tlineclose') {
			cur = null
			j++
			continue
		}
		if (cur)
			cur.toks.push(u)
		j++
	}
	let out = `::tag-timeline${color ? `{color="${esc(color)}"}` : ''}\n`
	if (headline)
		out += `#title\n${headline}\n#default\n`
	for (const seg of segs) {
		const body = render(seg.toks, 0, null).out
		out += `::tag-timeline-item\n#title\n${seg.cap}\n#default\n${body}\n::\n`
	}
	out += '::\n'
	return { out, next: j + 1 }
}

/* ---------- 主流程 ---------- */
function convertBody(body) {
	const p1 = protect(body)
	let work = convertLeaves(p1.text)
	const tokens = tokenize(work)
	work = render(tokens, 0, null).out
	work = p1.restore(work)
	// 折叠连续空行（保持最多 2 个）
	work = work.replace(/\n{3,}/g, '\n\n')
	return work
}

function splitFrontMatter(text) {
	if (!text.startsWith('---'))
		return { front: '', body: text }
	const end = text.indexOf('\n---', 3)
	if (end === -1)
		return { front: '', body: text }
	const nl = text.indexOf('\n', end + 1)
	const cut = nl === -1 ? text.length : nl + 1
	return { front: text.slice(0, cut), body: text.slice(cut) }
}

function hasTags(body) {
	return /\{%\s*[a-zA-Z0-9_]+/.test(body)
}

function main() {
	const args = process.argv.slice(2).filter(a => !a.startsWith('--'))
	const files = args.length
		? args.map(f => path.resolve(f))
		: fs.readdirSync(POSTS).filter(f => f.endsWith('.md')).map(f => path.join(POSTS, f))

	let changed = 0
	for (const file of files) {
		const raw = fs.readFileSync(file, 'utf8')
		const crlf = raw.includes('\r\n')
		const text = raw.replace(/\r\n/g, '\n')
		const { front, body } = splitFrontMatter(text)
		if (!hasTags(body))
			continue
		const converted = convertBody(body)
		const result = (front + converted).replace(/\n/g, crlf ? '\r\n' : '\n')
		if (DRY) {
			const outDir = path.join(ROOT, 'content/.preview')
			fs.mkdirSync(outDir, { recursive: true })
			fs.writeFileSync(path.join(outDir, path.basename(file)), result)
			console.log(`[dry] ${path.basename(file)}`)
		}
		else {
			fs.writeFileSync(file, result)
			console.log(`[ok] ${path.basename(file)}`)
		}
		changed++
	}
	console.log(`\n完成，处理 ${changed} 个文件${DRY ? '（预览写入 content/.preview/）' : ''}`)
}

main()
