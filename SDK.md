# SDK

一款 `Vue` 应用软件开发工具集合，自身仅基于 `vue-router` 扩展不同应用场景下的通用功能，根据实际需求安装不同插件来满足各种场景下的敏捷开发。

## 功能清单

- 提供事件中心管理器
- 提供集中清理函数
- 扩展路由器功能

## 安装方式

```ts
// sdk.ts
import { createAnimation, createKeepAlive, createSDK } from 'vue-app-sdk'

export const SDK = createSDK({
  // 配置路由器默认的扩展行为
  router: {
    // ...
  },
  // 安装插件
  plugins: [
    createAnimation({
      // ...
    }),
    createKeepAlive({
      // ...
    }),
  ],
})
```

```ts
// main.ts
// ...

const app = createApp({
  // ...
})

// 安装到 `Vue` 应用实例上
// 必须先安装路由器再安装 SDK
app.use(router)
app.use(SDK)

app.mount('#app')
```

## 使用方式

```html
<!-- App.vue -->
<script setup lang="ts">
import { useAppSDK } from 'vue-app-sdk'

// 可通过提供的 useAppSDK 获取 SDK 实例
const SDK = useAppSDK()
</script>
```

```ts
// xxx.ts
import { SDK } from '@/plugins/sdk'

// 非组件上下文时可通过导入 `SDK` 进行使用
SDK.cleanup()
```

## 事件中心

```ts
// types/sdk.d.ts
declare module 'vue-app-sdk' {
  interface AppSDKConfigHooks {
    // 注册全局事件类型
    'something-event'(...args: any[]): void
  }
}
```

```ts
// App.vue
const SDK = useAppSDK()

// 通过事件中心管理器注册事件监听
const removeHook = SDK.hooks.hook('something-event', (...args) => {
  console.log(args)
  // do something...
})

// 触发事件中心
SDK.hooks.callHook('something-event', 1, 2)

// 不需要时可移除监听
removeHook()

// 也可通过事件中心管理器移除
SDK.hooks.removeHooks('something-event')
```

## 路由扩展功能

### 1. 自动识别前进后退并派发对应事件

```ts
// App.vue
import { useAppSDK } from 'vue-app-sdk'

const SDK = useAppSDK()
SDK.hooks.hook('sdk:router:direction', (direction) => {
  console.log('当前跳转方向', direction)
})
```

```ts
// Page1.vue
import { useRouter } from 'vue-router'

const router = useRouter()
router.push('/Page2')
```

```ts
// Page2.vue
import { useRouter } from 'vue-router'

const router = useRouter()
router.back()
```

结果可自行模拟并查看控制台结果。

### 2. 支持跳转传递数据

```ts
// list.vue
import { useRouter } from 'vue-router'
import { useRouteDetails } from 'vue-app-sdk'

const router = useRouter()
function gotoDetailPage() {
  router.pushWithData('/Detail', { id: 1 })
}

const details = useRouteDetails<{ refreshTable?: boolean }>()
// 持续监听详情页传过来的消息
watch(() => details.data, (data) => {
  // 若详情页通知需要刷新表格则刷新
  if (data.refreshTable) refreshTable()
})

function refreshTable() {
  // ...
}
```

```ts
// detail.vue
import { useRouter } from 'vue-router'
import { useRouteDetails } from 'vue-app-sdk'

const details = useRouteDetails<{ id: number }>()
// 打印传过来的 id
console.log(details.data.id)

const router = useRouter()
function handleBack() {
  // 普通返回
  router.back()
}
function handleEdit() {
  // 返回后刷新表格
  router.backWithData({ refreshTable: true })
}
```

## 开发插件

```ts
// myPlugin.ts
import type { AppSDKPlugin } from 'vue-app-sdk'

// 若不需要接收参数也可直接返回插件函数
export function createMyPlugin(): AppSDKPlugin {
  return (sdk) => {
    // ...

    // 也可不挂载
    sdk.myPlugin = {
      // ...
    }
  }
}

// 类型扩展
declare module 'vue-app-sdk' {
  interface AppSDK {
    /**
     * 我的插件
     */
    myPlugin: {
      // ...
    }
  }
}
```

## 集中清理

通过调用 `SDK.cleanup()` 函数可通知扩展插件进行数据清理，例如 `createToken()` 会在 `cleanup` 时清理掉缓存数据，其他插件诸如此类！

## 热更新时内存引用失效

引入下面的函数用于修复 `vite` 开发时部分文件热更新可能导致内存引用丢失问题。

```ts
// sdk.ts
import { fixHotUpdateVite } from 'vue-app-sdk'

if (import.meta.env.DEV) fixHotUpdateVite()
```
