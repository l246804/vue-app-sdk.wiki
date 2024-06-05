## 功能清单

- [x] 动态授权编码列表
- [x] 指令式鉴权
- [x] 函数式鉴权

## API

### 配置项

```ts
interface AuthOptions {
  /**
   * 授权指令
   * @default 'auth'
   */
  directiveName?: string
}
```

### 实例

```ts
interface Auth {
  /**
   * 插件 ID
   */
  id: PluginID<Auth>

  /**
   * 配置项
   */
  options: AuthOptions

  /**
   * 授权指令
   */
  directive: Directive<Element, MaybeArray<string>>

  /**
   * 授权的编码列表，'*' 代表所有权限
   * @default []
   */
  readonly list: string[] | '*'

  /**
   * 授权
   * @param list 编码列表
   *
   * @example
   * ```ts
   * // 设置用户权限编码列表
   * fetchUser().then((user) => auth.empower(user.permissions))
   *
   * function fetchUser() {
   *   return Promise.resolve({ id: 1, name: 'admin', permissions: ['list:add', 'list:edit'] })
   * }
   * ```
   */
  empower: (list: string[] | '*') => void

  /**
   * 鉴权
   * @param codes 编码列表
   * @param op 操作符，默认 'or'
   *
   * @example
   * ```ts
   * // 单功能鉴权
   * auth.verify('list:add')
   *
   * // 多功能鉴权，满足单一功能编码
   * auth.verify(['list:add', 'list:edit'], 'or')
   *
   * // 多功能鉴权，需同时满足所有功能编码
   * auth.verify(['list:add', 'list:edit'], 'and')
   * ```
   */
  verify: (codes: MaybeArray<string>, op?: 'and' | 'or') => boolean

  /**
   * 插件安装
   */
  install: (sdk: AppSDKInternalInstance) => void
}
```

## 初始化

```ts
// sdk.ts
import { createAppSDK, createAuth } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  createAuth({
    // 安装时会自动注册鉴权指令，可通过传入 `directiveName` 更改指令名
    directiveName: 'auth' // 使用 `v-auth`
  })
)
```

## 使用方式

> 在调用 `sdk.cleanup()` 时自动清理授权的编码列表。

### 动态授权

```ts
import { AUTH_ID, useAppSDK } from 'vue-app-sdk'

const auth = useAppSDK().getPlugin(AUTH_ID)

getUserInfo().then(({ permission }) => {
  // 设置用户权限编码列表
  auth.empower(permission)

  // 授予所有权限
  // auth.empower('*')
})

function getUserInfo() {
  return Promise.resolve({
    id: 1,
    name: 'admin',
    permission: ['list:add', 'list:edit']
  })
}
```

### 指令式鉴权

```html
<!-- Xxx.vue -->
<template>
  <div>
    <button v-auth="'list.add'">新增</button>
    <button v-auth="'list.edit'">修改</button>
    <button v-auth:and="['list.add', 'list.edit']">删除</button>
  </div>
</template>
```

### 函数式鉴权

```html
<!-- Xxx.vue -->
<script setup>
import { useAppSDK, AUTH_ID } from 'vue-app-sdk'

const auth = useAppSDK().getPlugin(AUTH_ID)!

function handleDelete() {
  if (!auth.verify(['list.add', 'list.edit'], 'and')) {
    return alert('没有授权新增和编辑功能')
  }

  alert('删除成功')
}
</script>
```
