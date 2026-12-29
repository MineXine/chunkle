<script setup lang="ts">
/** 原站 {% folding color[, open], title %} → details.folding-tag */
const props = defineProps<{
	/** 颜色 token，原站以裸属性形式输出（如 blue=""），样式选择器依赖该属性 */
	color?: string
	title: string
	open?: boolean
}>()

// 原站把颜色写成 <details class="folding-tag" blue="">，这里保持同样的裸属性
const colorAttrs = computed(() => (props.color ? { [props.color]: '' } : {}))
</script>

<template>
	<details class="folding-tag" v-bind="colorAttrs" :open="open">
		<summary> {{ title }} </summary>
		<div class="content">
			<slot />
		</div>
	</details>
</template>
