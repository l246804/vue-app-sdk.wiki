更好的管理路由跳转后的滚动位置。

> 该插件源于 `antfu` 的 [vue-router-better-scroller](https://www.npmjs.com/package/vue-router-better-scroller)，但由于其仅适合于移动端前进后退跳转，在 `PC` 端常见的中后台管理应用中无法正常使用，这里基于源码开放了额外配置来同时满足 `PC` 端和移动端。

## 安装方式

```ts
// sdk.ts
import { createAppSDK, createRouterScroller } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  createRouterScroller({
    // 设置需要记录滚动位置的选择器
    selectors: {
      'window': true,
      'body': true,
      '.scrollable': true,
    },
  })
)
```

## 使用方式

> 默认会自动注册路由后置守卫，在跳转后延迟更改记录的滚动位置，但若存在 `Transition` 动画时可能无法达到预期效果，需在页面动画进入时手动触发滚动！

```html
<!-- App.vue -->
<script setup>
import { nextTick } from 'vue'
import { useAppSDK, ROUTER_SCROLLER_ID } from 'vue-app-sdk'

const routerScroller = useAppSDK().getPlugin(ROUTER_SCROLLER_ID)!
function handleRouterScroll() {
  // 动画进入时注入微任务触发滚动
  routerScroller.trigger()
}
</script>

<template>
  <RouterView v-slot="{ Component, route }">
    <Transition
      appear
      name="fade-transform"
      mode="out-in"
      @after-enter="handleRouterScroll"
    >
      <Component :is="Component" />
    </Transition>
  </RouterView>
</template>
```

## 搭配 `Tabs` 插件使用

```ts
// Tabs.vue
import { useAppSDK } from 'vue-app-sdk'

const { tabs, routerScroller, hooks } = useAppSDK()

// 注册路由前进事件
const unhook = sdk.hook('sdk:router:forward', (to) => {
  const needRevertPos = tabs.pages.some(({ fullPath }) => fullPath === to.fullPath)
  // 如果没有相同路径的标签页意味着新开页签，删除掉旧的位置记录
  if (!needRevertPos)
    routerScroller.positions.delete(to.fullPath)
})
onBeforeUnmount(() => {
  unhook()
})
```

若存在动态开启标签页功能时：

```ts
// Main.vue
import { ref, watch } from 'vue'
import { useAppSDK } from 'vue-app-sdk'

const { routerScroller } = useAppSDK()
const enableTabs = ref(true)
watch(enableTabs, (value) => {
  // 开启时关闭滚动器的后退滚动
  if (value) {
    routerScroller.options.scrollOnlyBackward = false
  }
  else {
    // 关闭时开启滚动器的后退滚动模式，并清理掉所有的记录信息
    routerScroller.positions.clear()
    routerScroller.options.scrollOnlyBackward = true
  }
}, { immediate: true })
```

## 清理缓存

默认会在 `cleanup` 和 `backward` 时清理无效缓存记录，也可根据下方代码手动清理。

```ts
const route = useRoute()
routerScroller.positions.delete(route.fullPath)
```
