<script setup lang="ts">
/** 原站 {% tip [class] %} → div.tip */
const props = defineProps<{ kind?: string }>()
</script>

<template>
	<div :class="['tip', props.kind]">
		<slot />
	</div>
</template>
