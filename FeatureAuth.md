应用功能授权管理。

## 安装方式

```ts
// sdk.ts
import { createAuth, createAppSDK } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  // 注册 AppSDK 时会自动注册 `v-auth` 指令，可通过传入 `directiveName` 更改指令名
  createAuth()
)
```

## 使用方式

```html
<!-- Xxx.vue -->
<script setup>
import { useAppSDK, AUTH_ID } from 'vue-app-sdk'

const auth = useAppSDK().getPlugin(AUTH_ID)!

// 动态设置拥有的权限编码
auth.empower(['list.add', 'list.edit', 'list.delete'])

function handleDelete() {
  if (!auth.hasAuth(['list.add', 'list.edit'], 'and')) {
    return alert('没有授权新增和编辑功能')
  }
  alert('删除成功')
}
</script>

<template>
  <div>
    <button v-auth="'list.add'">新增</button>
    <button v-auth="'list.edit'">修改</button>
    <button v-auth:and="['list.add', 'list.edit']">删除</button>
  </div>
</template>
```
