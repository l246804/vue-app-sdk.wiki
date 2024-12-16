## 功能清单

- [x] 自动识别前进后退
- [x] 支持路由跳转时传递数据

## API

### 配置项

```ts
interface RouterOptions {
  /**
   * Window 对象
   * @default window
   */
  window?: Window
  /**
   * 是否持久化详情记录，开启后会将 `detailsRecord` 存储在 `storage` 中，防止刷新丢失
   *
   * ***注意：持久化后会缓存每次导航的详情信息，默认只在导航后退时清理旧导航信息，也可手动执行 `router.clearDetails()` 清理全部缓存。***
   * @default true
   */
  persistentDetails?: boolean
  /**
   * 存储中心，支持实现 `Storage` 接口的对象
   * @default window.localStorage
   */
  storage?: StorageLikeAsync
  /**
   * 持久化到存储中心的键
   * @default __VUE_APP_SDK__ROUTE_DETAILS_RECORD__
   */
  storageKey?: string
  /**
   * 自定义识别导航方向
   * @param to 目标路由
   * @param from 来源路由
   */
  identifyDirection?: (ctx: {
    to: RouteLocationNormalized
    from: RouteLocationNormalized
    latestPosition: number | null
    currentPosition: number | null
  }) => NavigationDirection
}
```

## 初始化

```ts
// sdk.ts
import { createAppSDK } from 'vue-app-sdk'

export const sdk = createAppSDK({
  // 配置路由插件
  router: {
    // ...
  }
})
```

## 使用方式

> 在调用 `sdk.cleanup()` 时自动清理路由跳转数据。

### 识别前进后退

```ts
// App.vue
import { useAppSDK } from 'vue-app-sdk'

const sdk = useAppSDK()
sdk.hook('sdk:router:navigate', (direction) => {
  console.log('路由跳转方向：', direction)
})

sdk.hook('sdk:router:forward', (direction) => {
  console.log('路由前进 +1')
})

sdk.hook('sdk:router:backward', (direction) => {
  console.log('路由后退 +1')
})

sdk.hook('sdk:router:replace', (direction) => {
  console.log('路由刷新 +1')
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

### 跳转时传递数据

> 常用于平级跳转时传递数据，支持任意类型数据传递，开启缓存时仅支持缓存 JS 基础数据类型以及 `Array`、`Object` 类型数据！

```ts
// list.vue
import { useRouter } from 'vue-router'
import { useRouteDetails, watchDetails } from 'vue-app-sdk'

const router = useRouter()
function gotoDetailPage() {
  router.pushWithData('/Detail', { id: 1 })
}

const details = useRouteDetails<{ refreshTable?: boolean }>()
// 持续监听详情页传过来的消息
watch(() => details.data, (data) => {
  // 若详情页通知需要刷新表格则刷新
  if (details.from.path === '/Detail' && data.refreshTable)
    refreshTable()
})

// v3.4 新增 watchDetails，用于监听指定页面回传数据
watchDetails<{ refreshTable?: boolean }>('/Detail', (data) => {
  // 若详情页通知需要刷新表格则刷新
  if (data.refreshTable)
    refreshTable()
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
