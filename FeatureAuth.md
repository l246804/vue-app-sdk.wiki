应用功能授权管理器。

## 安装方式

```ts
// sdk.ts
import { createFeatureAuth, createSDK } from 'vue-app-sdk'

export const SDK = createSDK({
  plugins: [
    // 注册 AppSDK 时会自动注册 `v-auth` 指令，可通过传入 `directiveName` 更改指令名
    createFeatureAuth({
      // 传入用户的授权码列表
      authList: () => ['add', 'edit'],
    }),
  ],
})
```

## 使用方式

```html
<!-- Xxx.vue -->
<script setup>
import { useAppSDK } from 'vue-app-sdk'

const { featureAuth } = useAppSDK()

// 若未注册 AppSDK 时可局部注册指令
// const vAuth = featureAuth.directive

function handleDelete() {
  if (!featureAuth.hasAuth(['add', 'edit'], 'and')) {
    return alert('没有授权新增和编辑功能')
  }
  alert('删除成功')
}
</script>

<template>
  <div>
    <button v-auth="'add'">新增</button>
    <button v-auth="'edit'">修改</button>
    <button v-auth:and="['add', 'edit']">删除</button>
  </div>
</template>
```
