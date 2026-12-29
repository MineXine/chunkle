<template>
	<div class="contact-info">
		<div class="option">
			<i class="fas fa-rocket"></i>
			<div class="bloktop"></div>
			<div class="text">
				风吹草地现牛羊
				<div class="strip"></div>
				<div class="something"></div>
			</div>
		</div>
		<div class="option">
			<i class="fas fa-cube"></i>
			<div class="blok"></div>
			<div class="text">
				<div class="strip"></div>
				<div class="post-reward reward-card">
					<button class="reward-button tip-button">
						<span class="tip-button__text">投 喂</span>
						<div class="reward-main" style="width: 400% !important; left: -300PX !important;">
							<ul class="reward-all" style="padding: 0px 0px!important;">
								<li class="reward-item">
									<a class="about-reward" href="" target="_blank">
										<img class="post-qr-code-img" alt="微信" src="https://sourceimage.s3.bitiful.net/pay/weixin.jpg">
									</a>
									<div class="post-qr-code-desc">微信</div>
								</li>
								<li class="reward-item">
									<a class="about-reward" href="" target="_blank">
										<img class="post-qr-code-img" alt="支付宝" src="https://sourceimage.s3.bitiful.net/pay/zfb.png">
									</a>
									<div class="post-qr-code-desc">支付宝</div>
								</li>
							</ul>
						</div>
					</button>
				</div>
			</div>
		</div>
		<div class="option">
			<i class="fas fa-music"></i>
			<div class="blokbottom"></div>
			<div class="text aplayertext">
				<div class="strip"></div>
				<!-- 播放器初始化依赖 APlayer/Meting CDN（原站预览同样未加载），保留空容器 -->
				<div
					class="no-destroy" id="aplayer" mutex="true" listfolded="true" data-id="" data-preload="none"
					data-server="netease" data-volume="0.25" data-order="random" data-type="playlist"
					data-fixed="true" data-autoplay="false"
				></div>
			</div>
		</div>
	</div>
</template>

<style>
.post-qr-code-desc {
	margin: -30PX;
}
</style>
