<script setup lang="ts">
import type { NavItem } from '~/app.config'

const appConfig = useAppConfig()
const navGroups = computed(() => appConfig.nav as NavItem[])
const { data: stats } = useSiteStats()
</script>

<template>
	<div id="sidebar">
		<div id="menu-mask"></div>
		<div id="sidebar-menus">
			<div class="avatar-img is-center">
				<img src="/img/avatar.avif" onerror="onerror=null;src='/img/friend_404.gif'" alt="avatar">
			</div>
			<div class="sidebar-site-data site-data is-center">
				<a href="/archives/"><div class="headline">文章</div><div class="length-num">{{ stats?.postCount ?? 0 }}</div></a>
				<a href="/tags/"><div class="headline">标签</div><div class="length-num">{{ stats?.tagCount ?? 0 }}</div></a>
				<a href="/categories/"><div class="headline">分类</div><div class="length-num">{{ stats?.categoryCount ?? 0 }}</div></a>
			</div>
			<hr>
			<div class="menus_items">
				<div v-for="group in navGroups" :key="group.label" class="menus_item">
					<a class="site-page group" rel="external nofollow noreferrer">
						<span class="menuname">{{ group.label }}</span>
						<i class="fas fa-chevron-down"></i>
					</a>
					<ul class="menus_item_child">
						<li
							v-for="child in group.children"
							:key="child.to"
							class="menu-color"
							style="border-radius: 50px;"
						>
							<a
								v-if="child.external"
								class="site-page child"
								:href="child.to"
								target="_blank"
								rel="noopener"
							>
								<i :class="child.icon"></i>
								<span>{{ child.label }}</span>
							</a>
							<a v-else class="site-page child" :href="child.to">
								<i :class="child.icon"></i>
								<span>{{ child.label }}</span>
							</a>
						</li>
					</ul>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped lang="scss">
/* @theme-injected: 由 scripts/inject-component-styles.mjs 生成，勿手改 */
/* ── _layout/sidebar.styl ── */
#sidebar #menu-mask {
  position: fixed;
  z-index: 102;
  display: none;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.8);
}
#sidebar #sidebar-menus {
  position: fixed;
  top: 0;
  right: -300px;
  z-index: 103;
  overflow-x: hidden;
  overflow-y: auto;
  width: 300px;
  height: 100%;
  background: var(--sidebar-bg);
  -webkit-transition: all 0.5s;
  -moz-transition: all 0.5s;
  -o-transition: all 0.5s;
  -ms-transition: all 0.5s;
  transition: all 0.5s;
}
#sidebar #sidebar-menus.open {
  -webkit-transform: translate3d(-100%, 0, 0);
  -moz-transform: translate3d(-100%, 0, 0);
  -o-transform: translate3d(-100%, 0, 0);
  -ms-transform: translate3d(-100%, 0, 0);
  transform: translate3d(-100%, 0, 0);
}
#sidebar #sidebar-menus > .avatar-img {
  margin: 20px auto;
}
#sidebar #sidebar-menus .sidebar-site-data {
  padding: 0 10px;
}
#sidebar #sidebar-menus hr {
  margin: 20px auto;
}
#sidebar #sidebar-menus .menus_items {
  padding: 0 10px 40px;
}
#sidebar #sidebar-menus .menus_items .site-page {
  overflow: hidden;
  -o-text-overflow: ellipsis;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
  display: block;
  padding: 6px 30px 6px 22px;
  color: var(--font-color);
  font-size: 1.15em;
}
#sidebar #sidebar-menus .menus_items .site-page:hover {
  background: var(--text-bg-hover);
}
#sidebar #sidebar-menus .menus_items .site-page i:first-child {
  width: 15%;
  text-align: left;
}
#sidebar #sidebar-menus .menus_items .site-page.group > i:last-child {
  position: absolute;
  top: 0.78em;
  right: 18px;
  -webkit-transition: -webkit-transform 0.3s;
  -moz-transition: -moz-transform 0.3s;
  -o-transition: -o-transform 0.3s;
  -ms-transition: -ms-transform 0.3s;
  transition: transform 0.3s;
}
#sidebar #sidebar-menus .menus_items .site-page.group.hide > i:last-child {
  -webkit-transform: rotate(90deg);
  -moz-transform: rotate(90deg);
  -o-transform: rotate(90deg);
  -ms-transform: rotate(90deg);
  transform: rotate(90deg);
}
#sidebar #sidebar-menus .menus_items .site-page.group.hide + .menus_item_child {
  display: none;
}
#sidebar #sidebar-menus .menus_items .menus_item_child {
  margin: 0;
  list-style: none;
}
</style>
