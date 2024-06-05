## 功能清单

- [x] 自动还原路由滚动位置
- [x] 支持移动端和常见中后台管理页面

## API

### 配置项

```ts
interface RouterScrollerOptions {
  /**
   * 是否自动收集滚动位置
   * @default true
   */
  autoCollect?: MaybeRefOrGetter<boolean>

  /**
   * 允许捕获的选择器，支持特殊选择器 `window`、`body`
   */
  selectors: Record<string, boolean | RouterScrollHandler>

  /**
   * 默认的滚动行为
   */
  behavior?: ScrollOptions['behavior']

  /**
   * `selectors` 为 `true` 时默认将在导航成功后还原滚动位置，如果设为 `true` 则仅在导航后退时还原，适用于移动端
   * @default false
   */
  scrollOnlyBackward?: boolean
}
```

### 实例

```ts
interface RouterScroller {
  /**
   * 插件 ID
   */
  id: PluginID<RouterScroller>

  /**
   * 配置项
   */
  options: RouterScrollerOptions

  /**
   * 滚动位置记录
   */
  positions: Map<string, ScrollPositionCoordinatesGroup>

  /**
   * 是否自动模式
   */
  readonly isAuto: boolean

  /**
   * 切换自动模式
   * @param value 状态值
   */
  toggleAuto: (value?: boolean) => boolean

  /**
   * 启用自动模式
   */
  enableAuto: () => boolean

  /**
   * 禁用自动模式
   */
  disableAuto: () => boolean

  /**
   * 由于 `Transition` 动画可能导致元素自动还原滚动无效，此时可手动触发还原滚动
   * @example
   * ```html
   * <script setup lang="ts">
   * import { useAppSDK, ROUTER_SCROLLER_ID } from 'vue-app-sdk'
   *
   * const routerScroller = useAppSDK().getPlugin(ROUTER_SCROLLER_ID)!
   *
   * function handleAfterEnter() {
   *   // 手动触发滚动位置还原
   *   routerScroller.trigger()
   * }
   * </script>
   *
   * <template>
   *   <Transition @after-enter="handleAfterEnter">
   *     ...
   *   </Transition>
   * </template>
   * ```
   */
  trigger: () => Promise<void>

  /**
   * 获取滚动元素
   * @param selector 选择器
   * @returns 滚动元素
   */
  querySelector: (selector: string) => Element | Window | null | undefined

  /**
   * 获取滚动位置
   * @param el 滚动元素
   * @returns 滚动位置
   */
  getScrollPosition: (el: Element | Window) => ScrollPositionCoordinates

  /**
   * 捕获滚动位置
   */
  capturePositions: () => ScrollPositionCoordinatesGroup

  /**
   * 还原滚动位置
   * @param to 目标路由
   * @param from 来源路由
   * @param position 滚动位置
   * @param direction 导航方向
   * @param isManual 是否手动触发
   */
  applyPositions: (
    to: RouteLocationNormalized,
    from: RouteLocationNormalizedLoaded,
    position: ScrollPositionCoordinatesGroup | undefined,
    direction: NavigationDirection,
    isManual?: boolean
  ) => Promise<void>

  /**
   * 插件安装
   */
  install: (sdk: AppSDKInternalInstance) => void
}
```

## 初始化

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

> 在调用 `sdk.cleanup()` 时自动清理路由位置缓存。

### 基础用法

```html
<!-- App.vue -->
<script setup lang="ts">
import { useAppSDK, ROUTER_SCROLLER_ID } from 'vue-app-sdk'

const routerScroller = useAppSDK().getPlugin(ROUTER_SCROLLER_ID)!

function handleAfterEnter() {
   // 手动触发滚动位置还原
  routerScroller.trigger()
}
</script>

<template>
  <RouterView v-slot="{ Component, route }">
    <Transition
      appear
      name="fade-transform"
      mode="out-in"
      @after-enter="handleAfterEnter"
    >
      <Component
        :is="Component"
        :key="route.fullPath"
       />
    </Transition>
  </RouterView>
</template>

<style scoped>
.fade-transform-enter-active {
  /* ... */
}

.fade-transform-leave-active {
  /* ... */
}
</style>
```

### 搭配 `Tabs` 插件使用

```ts
// Tabs.vue
import { ROUTER_SCROLLER_ID, TABS_ID, useAppSDK } from 'vue-app-sdk'

const sdk = useAppSDK()
const [tabs, routerScroller] = sdk.getPlugins(TABS_ID, ROUTER_SCROLLER_ID)

// 注册路由前进事件
sdk.hookScope('sdk:router:forward', (to) => {
  const needRevertPos = tabs!.pages.some(({ fullPath }) => fullPath === to.fullPath)
  // 如果没有相同路径的标签页意味着新开页签，删除掉旧的位置记录
  if (!needRevertPos)
    routerScroller!.positions.delete(to.fullPath)
})
```

若存在动态开启标签页功能时：

```ts
// Main.vue
import { ref, watch } from 'vue'
import { ROUTER_SCROLLER_ID, TABS_ID, useAppSDK } from 'vue-app-sdk'

const [tabs, routerScroller] = useAppSDK().getPlugins(TABS_ID, ROUTER_SCROLLER_ID)
const enableTabs = ref(true)

watch(enableTabs, (value) => {
  if (value) {
    // 开启时关闭滚动器的后退滚动
    routerScroller!.options.scrollOnlyBackward = false

    // 启用时开启标签页的自动收集模式
    tabs!.enableAuto()
  }
  else {
    // 关闭时开启滚动器的后退滚动模式，并清理掉所有的记录信息
    routerScroller!.options.scrollOnlyBackward = true
    routerScroller!.positions.clear()

    // 关闭时禁用标签页的自动收集模式并强制清理所有的标签页数据
    tabs!.disableAuto()
    tabs!.removeAll(true)
  }
}, { immediate: true })
```
