# Token

应用令牌信息管理器。

## 安装方式

```ts
// sdk.ts
import { createSDK, createToken } from 'vue-app-sdk'

export const SDK = createSDK({
  plugins: [
    createToken({
      // `accessToken` 格式
      // - `normal`: 默认格式，`resolve()` 存储即所得
      // - `jwt`: JWT(JSON Web Token) 格式，`resolve()` 返回 `toJWT()` 格式
      format: 'jwt',

      // JWT(JSON Web Token) 前缀
      jwtPrefix: 'Bearer'
    }),
  ],
})
```

## 使用方式

```ts
// Login.vue
import { useAppSDK } from 'vue-app-sdk'
import { axios } from '@/utils/axios'

const { token } = useAppSDK()

async function login() {
  // ...
  const data = await axios('/login')
  if (data.status === 200) {
    // 设置令牌信息，刷新令牌非必须
    token.set({
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken || ''
    })
  }
  else {
    // 清除所有令牌信息，可传入指定令牌名
    token.clear()
  }
}
```

```ts
// axios.ts
import Axios from 'axios'

export const axios = Axios.create()

axios.interceptors.request.use((config) => {
  // 如果有访问令牌则携带
  if (SDK.token.has('accessToken'))
    // 获取最终的访问令牌
    config.headers.Authorization = SDK.token.resolve()

  return config
})
```

## 清理缓存

注册 `AppSDK` 后会自动注册 `cleanup` 事件，也可通过下面代码手动清理。

```ts
// ...

SDK.token.clearCache()
```
