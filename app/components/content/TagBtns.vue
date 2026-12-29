<script setup lang="ts">
import { isSafeRedirect, toSafeHref } from '~~/shared/utils/safe-link'

/** 原站 {% btns mods %} → div.btns */
const props = defineProps<{ mods?: string }>()
</script>

<template>
	<div :class="['btns', props.mods]">
		<slot />
	</div>
</template>
