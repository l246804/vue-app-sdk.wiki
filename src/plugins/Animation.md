## 功能清单

- [x] 动态切换路由动画名

## API

### 配置项

```ts
interface AnimationOptions {
  /**
   * 路由前进动画名称
   * @default 'forward'
   */
  forwardName?: MaybeRefOrGetter<string>
  /**
   * 路由后退动画名称
   * @default 'backward'
   */
  backwardName?: MaybeRefOrGetter<string>
}
```

### 实例

```ts
interface Animation {
  /**
   * 插件 ID
   */
  id: PluginID<Animation>

  /**
   * 配置项
   */
  options: AnimationOptions

  /**
   * 是否在路由导航后自动延迟启用动画
   */
  readonly isAutoEnabled: boolean

  /**
   * 动画启用状态
   * @default true
   */
  readonly isEnabled: boolean

  /**
   * 路由导航时的动画名称，禁用动画时将返回 `undefined`
   */
  readonly name: string | undefined

  /**
   * 前进动画名称
   */
  readonly forwardName: string

  /**
   * 后退动画名称
   */
  readonly backwardName: string

  /**
   * 设置是否在路由导航后自动延迟启用动画状态
   * @param value 状态值
   */
  setAutoEnabled: (value: boolean) => void

  /**
   * 设置动画启用状态
   * @param value 状态值
   */
  setEnabled: (value: boolean) => void

  /**
   * 启用动画
   */
  enable: () => void

  /**
   * 禁用动画
   *
   * ***注意：禁用时需设置 {@link https://cn.vuejs.org/api/built-in-components.html#transition Transition} 组件的 `css` 属性为 `false`，否则会影响切换效果！***
   */
  disable: () => void

  /**
   * 插件安装
   */
  install: (sdk: AppSDKInternalInstance) => Uninstall
}
```

## 初始化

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

> 在调用 `sdk.cleanup()` 时自动还原插件状态。

```html
<!-- App.vue -->
<script setup lang="ts">
import { useAppSDK, ANIMATION_ID } from 'vue-app-sdk'

const animation = useAppSDK().getPlugin(ANIMATION_ID)!

const router = useRouter()
function replacePage() {
  // 禁用导航动画
  animation.disable()
  router.replace('/a')
}

function pushPage() {
  // 前进动画
  router.push('/b')
}

function backPage() {
  // 后退动画
  router.back()
}
</script>

<template>
  <RouterView v-slot="{ Component: routerComp }">
    <!-- 禁用导航动画时同步禁用 Transition.css -->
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
