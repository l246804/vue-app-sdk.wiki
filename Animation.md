根据路由前进后退自动切换动画功能，该插件更适合移动端场景。

## 安装方式

```ts
// sdk.ts
import { createAnimation, createAppSDK } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  createAnimation({
    // 设置前进后退动画类名
    forwardName: 'forward',
    backwardName: 'backward',
  })
)
```

## 使用方式

```html
<!-- App.vue -->
<script setup lang="ts">
import { useAppSDK, ANIMATION_ID } from 'vue-app-sdk'

const animation = useAppSDK().getPlugin(ANIMATION_ID)!

const router = useRouter()
function replacePage() {
  // 需要禁用导航动画时
  // 禁用时需要设置 Transition.css 为 false，否则会影响切换效果
  animation.disable()
  router.replace('/a')
}

function pushPage() {
  // 除过 back() 和 go(-n) 时自动认为是前进，会采用 forwardName 动画
  router.push('/b')
}

function backPage() {
  // 会采用 backwardName 动画
  router.back()
}
</script>

<template>
  <RouterView v-slot="{ Component: routerComp }">
    <Transition :name="animation.name" :css="animation.isEnabled">
      <Component :is="routerComp" />
    </Transition>
  </RouterView>
</template>

<style scoped>
/* 前进动画 */
.forward-active {
  /* ... */
}

/* 后退动画 */
.backward-active {
  /* ... */
}
</style>
```
