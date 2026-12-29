<script setup lang="ts">
function hideConsole() {
	;(window as any).ctrl?.hideConsole?.()
}

function consoleDark() {
	;(window as any).ctrl?.switchDarkMode?.()
}

function consoleAside() {
	;(window as any).ctrl?.hideAsideBtn?.()
}

function consoleBack() {
	;(window as any).ctrl?.consoleBackBtn?.()
}
</script>

<template>
	<div class="c-c eject" id="console">
		<div class="eject-head">
			<span>控制中心</span>
			<div class="c-c eject-head-btns">
				<div class="close-btn" @click="hideConsole"><i class="fas fa-circle-xmark"></i></div>
			</div>
		</div>
		<div class="console-btn-group">
			<div class="console-btn-item" id="darkItem">
				<a class="switchButton" id="darkSwitchBtn" title="深色模式" href="javascript:void(0);" rel="external nofollow" @click="consoleDark">
					<i class="fas fa-moon" id="iconDarkMode"></i>
				</a>
			</div>
			<div class="console-btn-item" id="charItem">
				<a class="switchButton" id="charSwitchBtn" type="button" title="簡/繁" href="javascript:void(0);" rel="external nofollow">
					<i class="fas" id="iconCharMode" style="font-size: 1.5rem;">繁</i>
				</a>
			</div>
			<div class="console-btn-item" id="asideItem">
				<a class="switchButton" id="asideSwitchBtn" title="单栏/双栏" href="javascript:void(0);" rel="external nofollow" @click="consoleAside">
					<i class="fas fa-arrows-alt-h" id="iconAside"></i>
				</a>
			</div>
		</div>
		<div class="console-mask" @click="consoleBack"></div>
	</div>
</template>

<style scoped lang="scss">
/* @theme-injected: 由 scripts/inject-component-styles.mjs 生成，勿手改 */
/* 控制中心界面功能按钮样式 */
#console {
  display: flex;
  position: fixed;
  width: 100vw;
  height: 100vh;
  top: 0;
  left: 0;
  z-index: 9999;
  justify-content: center;
  opacity: 0;
  transition: 0.3s ease-out;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}
#console.show {
  opacity: 1;
  pointer-events: all;
}
#console .close-btn {
  width: 35px;
  height: 35px;
  position: fixed;
  right: 5%;
  top: 5%;
  font-size: 35px;
  color: var(--font-color);
  cursor: pointer;
  transition: 0.3s;
  display: flex;
}
#console .console-btn-group {
  display: flex;
  margin: 1rem auto 0 auto;
  justify-content: center;
  width: fit-content;
  top: auto!important;
}
#console .console-btn-group .console-btn-item:not(:last-child) {
  margin-right: 0.5rem;
}
#console .console-btn-group .console-btn-item {
  width: 60px;
  height: 60px;
  transition: 0.3s;
  cursor: pointer;
}
#console .console-btn-group .console-btn-item a {
  width: 100%;
  height: 100%;
  background: var(--card-bg);
  border: var(--style-border);
  border-radius: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--font-color);
}
[data-theme = dark] a#darkSwitchBtn {
  background: rgba(50, 150, 255, 0.9) !important;
  color: var(--anzhiyu-white) !important;
}
/* hover变色开关 */
/* #console .console-btn-group .console-btn-item a:hover {
  background: var(--gavin-op-dis-3) !important;
}
*/

#console .console-btn-group .console-btn-item.on a {
  background: rgba(50, 150, 255, 0.9);
  color: var(--anzhiyu-white);
  transition: 0.3s;
}
#console .console-btn-group i {
  font-size: 1.8rem; /*图标大小*/
}
#console.show .console-mask {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
#console .console-mask {
  background: var(--anzhiyu-maskbgdeep);
  backdrop-filter: blur(0px);
  -webkit-backdrop-filter: blur(0px);
  width: 100vw;
  height: 100vh;
  top: 0;
  left: 0;
  position: absolute;
  z-index: -1;
  transition: 0.3s;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}
.console-head {
  position: fixed;
  display: flex;
  top: 3.5%;
  left: 5%;
  font-size: 1.5rem;
  font-weight: 900;
}
.fas {
  font-weight: 900;
  font-family: "Font Awesome 6 Free";
  font-style: normal;
  line-height: 1;
}
/* 控制中心界面功能按钮样式 */
#console {
    z-index: 999;
    overflow-y: auto;
    overflow-x: hidden;
}
#console .eject-mask {
    min-height: 650px;
}
#console .console-btn-group {
    display: flex;
    position: absolute;
    top: 565px;
    justify-content: space-between;
    width: 290px;
    opacity: 0;
    transition: .5s ease;
}
#console.show .console-btn-group {
    opacity: 1;
}
#console .console-btn-group.hide {
    display: none;
}
/* #console .console-btn-group .console-btn-item:not(:last-child) {
    margin-right: 0.5rem;
}
*/

#console .console-btn-group .console-btn-item {
    width: 4rem;
    height: 4rem;
    transition: 0.5s ease;
    cursor: pointer;
    transform: scale(0.6) translateY(-100px);
}
#console.show .console-btn-group .console-btn-item {
    transform: scale(1) translateY(0px);
}
#console .console-btn-group .console-btn-item a {
    width: 100%;
    height: 100%;
    background: var(--f-0);
    /* border: var(--style-border); */
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--font-color);
    transition: all .5s;
}
[data-theme=dark] a#darkSwitchBtn {
    background: var(--gavin-blue2) !important;
    color: #fff !important;
}
/* hover变色开关 */
/* #console .console-btn-group .console-btn-item a:hover {
    background: rgba(var(--op-dis), .3) !important;
  }
*/

#console .console-btn-group .console-btn-item.on a {
    background: var(--gavin-blue2);
    color: #fff;
    transition: 0.3s;
}
#console .console-btn-group i {
    font-size: 2rem;
    display: flex;
    align-items: center;
    /*图标大小*/
}
</style>
