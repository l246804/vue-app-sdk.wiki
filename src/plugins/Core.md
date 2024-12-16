`vue-app-sdk` 核心功能。

## 功能清单

- [x] 插件中心管理
- [x] 全局事件中心管理
- [x] 扩展路由器功能

## API

### 配置项

```ts
interface AppSDKOptions {
  /**
   * 内置扩展路由器插件配置
   */
  router?: RouterOptions
}
```

### Hookable

[Hookable 传送门](https://www.npmjs.com/package/easy-hookable)

### 实例

```ts
interface AppSDK extends Hookable {
  /**
   * 配置项
   */
  options: AppSDKOptions

  /**
   * 是否已初始化
   */
  isInitialed: boolean

  /**
   * Vue 实例
   */
  app?: App

  /**
   * VueRouter 实例
   */
  router?: Router

  /**
   * 插件列表
   */
  readonly plugins: Plugin[]

  /**
   * 注册插件
   * @param plugin 插件
   *
   * @example
   * ```ts
   * sdk.use(Plugin1).use(Plugin2)
   * ```
   */
  use: (plugin: Plugin) => AppSDK

  /**
   * 根据插件 ID 获取插件实例
   * @param id 插件 ID
   *
   * @example
   * ```ts
   * const Plugin1 = sdk.getPlugin(Plugin1ID)!
   * Plugin1.run()
   * ```
   */
  getPlugin: (id: string | PluginID) => Plugin | undefined

  /**
   * 根据插件 ID 列表获取插件实例列表
   * @param ids 插件 ID 列表
   *
   * @example
   * ```ts
   * const [Plugin1, Plugin2] = sdk.getPlugins(Plugin1ID, Plugin2ID)
   *
   * Plugin1?.run()
   * Plugin2?.test()
   * ```
   */
  getPlugins: (...ids: (string | PluginID)[]) => (Plugin | undefined)[]

  /**
   * 集中清理插件缓存，不会影响插件正常运行
   */
  cleanup: () => void

  /**
   * 手动初始化 AppSDK
   * @param app Vue 应用实例
   */
  init: (app: App) => void

  /**
   * 手动销毁 AppSDK
   * 会依次执行：清理缓存 => 卸载插件 => 移除全部事件监听 => 释放内部数据
   */
  destroy: () => void

  /**
   * 安装到 Vue 实例
   * @param app Vue 应用实例
   */
  install: (app: App) => void

  /**
   * 同步触发指定事件回调列表
   * @param name 指定事件
   * @param args 回调参数
   */
  callHookSync: (name: string, ...args: any[]) => void

  /**
   * 注册事件并在 `onScopeDispose()` 时自动移除监听
   * @param name 事件名
   * @param callback 回调句柄
   */
  hookScope: (name: string, callback: Function) => void
}
```

## 初始化

```ts
// sdk.ts
import { createAppSDK } from 'vue-app-sdk'

// 创建 SDK 实例
const sdk = createAppSDK({
  // opts...
})
```

```ts
// main.ts
// ...

const app = createApp(App)

// 必须先注册路由器
app.use(router)
// 注册 SDK
app.use(sdk)

app.mount('#app')
```

## 扩展 SDK

```ts
// sdk.ts
import { createAnimation, createAppSDK } from 'vue-app-sdk'

// 创建 SDK 实例
export const sdk = createAppSDK({
  // opts...
})

// 注册转场动画插件
sdk.use(
  createAnimation({
    forwardName: 'forward',
    backwardName: 'backward',
  })
)
```

## 使用方式

### 获取 SDK 实例

- `useAppSDK`

**注意：仅支持在 `setup` 阶段获取。**

```html
<script setup lang="ts">
import { useAppSDK } from 'vue-app-sdk'

const sdk = useAppSDK()
</script>
```

- `app.config.globalProperties`

```html
<script setup lang="ts">
import { getCurrentInstance } from 'vue'

const sdk = getCurrentInstance()!.proxy!.$appSDK
</script>

<template>
  <!-- 模板内部可直接通过 $appSDK 获取 -->
  <div>{{ $appSDK }}</div>
</template>
```

- `src/sdk.ts`

```html
<script setup lang="ts">
import { sdk } from '@/sdk'
</script>
```

### 事件中心

```ts
// types/sdk.d.ts
declare module 'vue-app-sdk' {
  interface AppSDKHooks {
    // 自定义全局事件类型
    'something-event': (value1: number, value2: string) => void
  }
}
```

```ts
// 注册事件监听
const removeHook = SDK.hook('something-event', (value1, value2) => {
  console.log(value1, value2)
  // do something...
})

// 触发事件
sdk.callHook('something-event', 1, '2')

// 不需要时可移除监听回调
removeHook()

// 移除指定事件全部回调
sdk.removeHooks('something-event')
```

### 路由扩展功能

[查看详情](Router)

## 集中清理

`AppSDK` 内置了 `sdk:cleanup` 事件，通过调用 `sdk.cleanup()` 来通知插件进行缓存数据的清理，**清理的数据不得影响插件和应用的正常运行**，常用于**退出登录**时调用。

## 插件开发

```ts
// myPlugin.ts
import type { Plugin, PluginID } from 'vue-app-sdk'

// 创建插件 ID，用于在 `sdk.getPlugin(id)` 时获取插件实例
// 推荐使用 `PluginID<TPlugin>` 定义插件 ID，可以在 `getPlugin(id)` 时被智能感知
export const MY_PLUGIN_ID: PluginID<MyPlugin> = Symbol('MyPlugin')

// 使用类来实现 `Plugin` 接口
// 类的方法推荐使用箭头函数编写，避免调用时丢失 `this`
export class MyPlugin implements Plugin {
  // 设置插件 ID
  id = MY_PLUGIN_ID

  // 插件被安装时执行
  install = () => {
    // do something...

    // 插件被卸载时执行，优先级高于 `uninstall()`
    // return () => {}
  }

  // 插件卸载时执行
  uninstall = () => {
    // dom something...
  }
}
```
