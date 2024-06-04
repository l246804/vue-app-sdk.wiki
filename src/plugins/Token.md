## 功能清单

- [x] 支持单一令牌和多令牌缓存
- [x] 支持 JWT(JSON Web Token) 格式配置

## API

```ts
interface TokenProfile {
  /**
   * 访问令牌格式
   * - `normal`: 默认格式，`resolve()` 存储即所得
   * - `jwt`: JWT(JSON Web Token) 格式，`resolve()` 返回 `toJWT()` 格式
   *
   * @default 'normal'
   */
  format?: MaybeRefOrGetter<'normal' | 'jwt'>
  /**
   * 默认的 JWT(JSON Web Token) 前缀
   * @default 'Bearer'
   */
  jwtPrefix?: string
}

interface Token {
  /**
   * 配置项
   */
  options: TokenOptions;
  constructor(
  /**
   * 配置项
   */
  options?: TokenOptions);
  id: PluginID<Token>;
  /**
   * 令牌状态
   */
  private _state;
  /**
   * 令牌配置
   */
  private _tokenProfile;
  /**
   * 指定令牌是否存在
   * @param type 令牌类型
   * @param key 令牌键
   * @example
   * ```ts
   * // 应用仅存在单令牌
   * Token.has('accessToken')
   *
   * // 应用存在多令牌
   * Token.has('accessToken', 'second')
   * ```
   */
  has: (type: TokenType, key?: TokenKey) => boolean;
  /**
   * 获取指定令牌
   * @param type 令牌类型
   * @param key 令牌键
   * @example
   * ```ts
   * // 应用仅存在单令牌
   * Token.get('accessToken')
   *
   * // 应用存在多令牌
   * Token.get('accessToken', 'second')
   * ```
   */
  get: (type: TokenType, key?: TokenKey) => string;
  /**
   * 设置令牌状态
   * @param type 令牌类型
   * @param value 令牌
   * @param key 令牌键
   * @example
   * ```ts
   * // 应用仅存在单令牌
   * Token.set('accessToken', 'token value')
   *
   * // 应用存在多令牌
   * Token.set('accessToken', 'token value', 'second')
   * ```
   */
  set(type: TokenType, value?: string, key?: TokenKey, profile?: TokenProfile): void;
  /**
   * 设置令牌状态
   * @param type 令牌类型
   * @param value 多令牌值
   * @example
   * ```ts
   * import { NORMAL_TOKEN } from 'vue-app-sdk'
   *
   * // 应用仅存在单令牌
   * Token.set('accessToken', { [NORMAL_TOKEN]: 'token value' })
   *
   * // 应用存在多令牌
   * Token.set('accessToken', { [NORMAL_TOKEN]: 'token value', second: 'token value' })
   * ```
   */
  set(type: TokenType, value?: Record<TokenKey, string>, profile?: TokenProfile): void;
  /**
   * 清理令牌状态
   * @param type 令牌类型，设为空时清理全部令牌
   * @param key 令牌键，设为空时清理指定类型全部令牌
   * @example
   * ```ts
   * // 应用仅存在单令牌
   * Token.clear('accessToken')
   *
   * // 应用存在多令牌
   * Token.clear('accessToken', 'second')
   *
   * // 删除指定类型所有令牌
   * Token.clear('accessToken', '')
   *
   * // 删除全部令牌
   * Token.clear()
   * ```
   */
  clear: (type?: TokenType, key?: TokenKey) => void;
  /**
   * 转为 JWT(JSON Web Token) 格式令牌
   * @param prefix JWT(JSON Web Token) 前缀
   * @param key 令牌键
   * @returns JWT(JSON Web Token) 格式令牌
   * @example
   * ```ts
   * // 默认格式
   * const token = createToken()
   * token.set('accessToken', 'abcdefg')
   *
   * // 使用默认 `jwtPrefix`
   * token.toJWT() // 'abcdefg'
   *
   * // 使用自定义 `prefix`
   * token.toJWT('Bearer') // 'Bearer abcdefg'
   *
   * // JWT 格式
   * const token = createToken({ format: 'jwt' })
   * token.set('accessToken', 'abcdefg')
   *
   * // 使用默认 `jwtPrefix`
   * token.toJWT() // 'Bearer abcdefg'
   *
   * // 使用自定义 `prefix`
   * token.toJWT('Auth') // 'Auth abcdefg'
   * ```
   */
  toJWT: (prefix?: string, key?: TokenKey) => string;
  /**
   * 根据设定令牌格式获取访问令牌
   * @param key 令牌键
   * @example
   * ```ts
   * // 默认格式
   * const token = createToken()
   * token.set('accessToken', 'abcdefg')
   * token.resolve() // 'abcdefg'
   *
   * // JWT 格式
   * const token = createToken({ format: 'jwt' })
   * token.set('accessToken', 'abcdefg')
   * token.resolve() // 'Bearer abcdefg'
   * ```
   */
  resolve: (key?: TokenKey) => string;
  /**
   * 获取令牌配置
   * @param key 令牌键
   */
  getTokenProfile: (key?: TokenKey) => TokenProfile;
  install: (sdk: AppSDKInternalInstance) => void;
}
```

## 初始化

```ts
// sdk.ts
import { createAppSDK, createToken } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  createToken({
    // `accessToken` 格式
    // - `normal`: 默认格式，`resolve()` 存储即所得
    // - `jwt`: JWT(JSON Web Token) 格式，`resolve()` 返回 `toJWT()` 格式
    format: 'jwt',

    // JWT(JSON Web Token) 前缀
    jwtPrefix: 'Bearer'
  }),
)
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
