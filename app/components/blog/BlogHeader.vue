<script setup lang="ts">
import type { NavItem } from '~/app.config'

const appConfig = useAppConfig()

const navGroups = computed(() => appConfig.nav as NavItem[])
const backMenu = computed(() => appConfig.backMenu)

function toggleDark() {
	;(window as any).switchDarkMode?.()
}

function showConsole() {
	;(window as any).ctrl?.showConsole?.()
}
</script>

<template>
	<header class="not-top-img" id="page-header">
		<nav id="nav">
			<span id="blog_name">
				<div class="back-home-button" tabindex="-1">
					<i class="back-home-button-icon fas fa-grip-vertical"></i>
					<div class="back-menu-list-groups">
						<div v-for="group in backMenu" :key="group.title" class="back-menu-list-group">
							<div class="back-menu-list-title">{{ group.title }}</div>
							<div class="back-menu-list">
								<template v-for="item in group.items" :key="item.to">
									<a
										v-if="item.external"
										class="back-menu-item"
										:href="item.to"
										rel="external nofollow"
										:title="item.label"
										target="_blank"
									>
										<img class="back-menu-item-icon" :src="item.icon" :alt="item.label">
										<span class="back-menu-item-text">{{ item.label }}</span>
									</a>
									<a v-else class="back-menu-item" :href="item.to" :title="item.label">
										<img class="back-menu-item-icon" :src="item.icon" :alt="item.label">
										<span class="back-menu-item-text">{{ item.label }}</span>
									</a>
								</template>
							</div>
						</div>
					</div>
				</div>
				<a id="site-name" href="/">
					<div class="title">{{ appConfig.title }}</div>
					<i class="fa-solid fa-house"></i>
				</a>
			</span>
			<div id="menus">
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
				<div class="nav-button" id="search-button">
					<a class="site-page social-icon search"><i class="fas fa-search fa-fw"></i></a>
				</div>
				<div class="nav-button" id="search-button">
					<a class="nav-rightbutton site-page darkmode_switchbutton" @click="toggleDark"><i class="fas fa-adjust"></i></a>
				</div>
				<div class="nav-button" id="console-switch">
					<a
						class="console-switch-btn"
						href="javascript:void(0);"
						rel="external nofollow"
						title="控制中心"
						@click="showConsole"
					><i class="anzhiyu-icon-train anzhiyufont"></i></a>
				</div>
				<div class="nav-button" id="search-button" title="随机前往一个开往项目网站">
					<a
						class="site-page"
						draggable="false"
						target="_blank"
						href="https://www.travellings.cn/go.html"
						rel="external nofollow noopener"
						title="随机前往一个开往项目网站"
					><i class="anzhiyu-icon-train anzhiyufont"></i></a>
				</div>
				<div class="nav-button" id="toggle-menu">
					<a class="site-page"><i class="fas fa-bars fa-fw"></i></a>
				</div>
			</div>
		</nav>
	</header>
</template>

<style scoped lang="scss">
/* @theme-injected: 由 scripts/inject-component-styles.mjs 生成，勿手改 */
/* ── console.css ── */
/* 导航栏中控制中心按钮样式 */
#console-switch {
  display: flex;
  width: 35px;
  height: 35px;
  padding: 0;
  align-items: center;
  justify-content: center;
  transition: 0.3s;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  margin-left: 0.5em;
  font-size: 1.4rem;
}
#console-switch:hover {
  background: var(--anzhiyu-main);
  color: var(--anzhiyu-white) !important;
}
/* ── _gavin_diy_style/console.css ── */
/* ********************************************************新控制中心***************************************************************** */
/* 控制中心按钮样式 */
#console-switch {
    display: flex;
    width: 35px;
    height: 35px;
    padding: 0;
    align-items: center;
    justify-content: center;
    transition: 0.3s;
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    margin-left: 0.5em;
    font-size: 1.4rem;
}
</style>
