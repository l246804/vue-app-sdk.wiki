应用路由页面缓存管理器。

## 安装方式

```ts
// sdk.ts
import { createKeepAlive, createSDK } from 'vue-app-sdk'

export const SDK = createSDK({
  plugins: [
    createKeepAlive({
      // 自动在路由前进后退时收集和清理缓存，默认开启
      // 自动模式更适合移动端场景
      autoCollectAndClean: true,
      // 根据路由添加缓存前回调，返回假值将阻止添加
      beforeRouteAdd: (route) => route.meta.isKeepAlive,
    }),
  ],
})
```

## 使用方式

```html
<!-- App.vue -->
<script setup>
import { useAppSDK } from 'vue-app-sdk'

const { keepAlive } = useAppSDK()

// 刷新页面功能
const showView = ref(true)
function refreshPage() {
  const currentRoute = router.currentRoute.value.matched.slice(-1)[0]
  if (currentRoute) keepAlive.refreshRouteCache(currentRoute)

  showView.value = false
  nextTick(() => {
    showView.value = true
  })
}

// 切换自动模式
keepAlive.toggleAuto(false)
</script>

<template>
  <div class="toolkit">
    <button @click="refreshPage">刷新当前页</button>
  </div>
  <div class="view-container">
    <RouterView v-slot="{ Component, route }">
      <KeepAlive :include="keepAlive.names.value">
        <Component
          :is="Component"
          v-if="showView"
          :key="route.fullPath"
        />
      </KeepAlive>
    </RouterView>
  </div>
</template>
```

## 清理缓存

注册 `AppSDK` 后会自动注册 `cleanup` 事件，也可通过下面代码手动清理。

```ts
// ...

SDK.keepAlive.clearCache()
```
