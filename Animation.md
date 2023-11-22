根据路由前进后退自动切换动画功能，该插件更适合移动端场景。

## 安装方式

```ts
// sdk.ts
import { createAnimation, createSDK } from 'vue-app-sdk'

export const SDK = createSDK({
  plugins: [
    createAnimation({
      // 设置前进后退动画类名
      valueForward: 'forward',
      valueBackward: 'backward',
    }),
  ],
})
```

## 使用方式

```html
<!-- App.vue -->
<script setup lang="ts">
import { useAppSDK } from 'vue-app-sdk'

const { name: transitionName, ...animationControls } = useAppSDK().animation

const router = useRouter()
function replacePage() {
  // 启用状态默认会在切换路由后还原，可通过 allowRevert 禁止还原
  // animationControls.allowRevert(false)

  // 需要禁用导航动画时
  // 禁用时需要设置 Transition.css 为 false，否则会影响切换效果
  animationControls.disable()
  router.replace('/a')
}

function pushPage() {
  // 除过 back() 和 go(-n) 时自动认为是前进，会采用 valueForward 动画
  router.push('/b')
}

function backPage() {
  // 会采用 valueBackward 动画
  router.back()
}
</script>

<template>
  <RouterView v-slot="{ Component: routerComp }">
    <Transition :name="transitionName" :css="!!transitionName">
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
