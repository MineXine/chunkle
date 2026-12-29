<template>
	<div id="local-search">
		<div class="search-dialog">
			<nav class="search-nav">
				<span class="search-dialog-title">搜索</span>
				<span id="loading-status"></span>
				<button class="search-close-button"><i class="fas fa-times"></i></button>
			</nav>
			<div class="is-center" id="loading-database">
				<i class="fas fa-spinner fa-pulse"></i><span> 数据库加载中</span>
			</div>
			<div class="search-wrap">
				<div id="local-search-input">
					<div class="local-search-box">
						<input class="local-search-box--input" placeholder="搜索文章" type="text">
					</div>
				</div>
				<hr>
				<div id="local-search-results"></div>
			</div>
		</div>
		<div id="search-mask"></div>
	</div>
</template>
