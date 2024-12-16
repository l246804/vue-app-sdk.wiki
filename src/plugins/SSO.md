## 功能清单

- [x] 验证是否来源于 SSO
- [x] 收集 SSO 参数
- [x] 跳转至 SSO 页面

## API

### 配置项

```ts
interface SSOOptions {
  /**
   * 需要验证的参数列表，若存在多种情况可进行分组设置
   * @example
   * ```ts
   * // 不分组配置
   * createSSO({ verifyParams: ['token', { name: 'state', required: false }] })
   *
   * // 分组配置
   * createSSO({
   *   verifyParams: {
   *     success: ['token', { name: 'state', required: false }],
   *     error: ['error'],
   *   }
   * })
   * ```
   */
  verifyParams: VerifyParamType[] | Record<string, VerifyParamType[]>
  /**
   * 获取单点登录地址
   * @example
   * ```ts
   * import { template } from 'nice-fns'
   *
   * // 创建模板编译函数
   * const compiled = template('http://127.0.0.1:3000/login?redirect={{redirectUri}}', {
   *   // 解析 `{{}}`，用于替换实际数据
   *   interpolate: /\{\{([\s\S]+?)\}\}/g
   * })
   *
   * const sso = createSSO({
   *   // 传入重定向地址以获取 SSO 地址
   *   resolveSSOUri: (redirectUri) => compiled({ redirectUri })
   * })
   * ```
   */
  resolveSSOUri: (redirectUri: string) => string
}
```

### 实例

```ts
interface SSO {
  /**
   * 插件 ID
   */
  id: PluginID<SSO>

  /**
   * 配置项
   */
  options: SSOOptions

  /**
   * 验证路由是否来源于单点登录
   * @param route 路由
   *
   * @example
   * ```ts
   * router.beforeEach((to) => {
   *   if (sso.isFromSSO(to)) {
   *     console.log('来源于 SSO')
   *   }
   * })
   * ```
   */
  isFromSSO: (route: RouteLocationNormalized) => boolean

  /**
   * 获取验证参数
   * @param route 路由
   *
   * @example
   * ```ts
   * router.beforeEach((to) => {
   *   if (sso.isFromSSO(to)) {
   *     const [groupKey, params] = sso.getVerifyParams(to)
   *     console.log('验证分组：', groupKey)
   *     console.log('SSO 参数：', params)
   *   }
   * })
   * ```
   */
  getVerifyParams: <T = LocationQuery>(route: RouteLocationNormalized) => [groupKey: string, params: T]

  /**
   * 剔除 `route.query` 里的验证参数
   * @param query 路由查询参数
   * @param params 验证参数
   *
   * @example
   * ```ts
   * router.beforeEach((to) => {
   *   if (sso.isFromSSO(to)) {
   *     const [groupKey, params] = sso.getVerifyParams(to)
   *     console.log('验证分组：', groupKey)
   *     console.log('SSO 参数：', params)
   *     return {
   *      path: to.path,
   *      params: to.params,
   *      query: sso.omitVerifyParams(to.query),
   *      replace: true,
   *     }
   *   }
   * })
   * ```
   */
  omitVerifyParams: (query: LocationQuery, params: any) => LocationQuery

  /**
   * 跳转至单点登录页
   */
  gotoSSO: () => void

  /**
   * 插件安装
   */
  install: () => void
}
```

## 初始化

```ts
// sdk.ts
import { createAppSDK, createSSO } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  createSSO({
    // 验证参数
    verifyParams: {
      // 成功分组，必须验证 `token` 是否存在
      success: ['token', { name: 'state', required: false }],
      // 失败分组，必须验证 `error` 是否存在
      error: ['error']
    },

    // 获取 SSO 地址
    resolveSSOUri: (redirectUri) => `http://127.0.0.1:3000/login?redirect_uri=${redirectUri}`,
  }),
)
```

## 使用方式

> 推荐搭配 `vue-router` 的前置守卫使用！

```ts
// router.ts

// ...

router.beforeEach(async (to, from) => {
  const sso = sdk.getPlugin(SSO_ID)!

  // 判断是否来源于 SSO
  if (sso.isFromSSO(to)) {
    // 获取验证参数
    const [groupKey, params] = sso.getVerifyParams(to)

    // 认证失败
    if (groupKey === 'error') {
      // 清理令牌缓存
      token.clear()
      // 提示错误信息
      alert(params.error as string)
      // 前往 SSO 页面认证
      sso.gotoSSO()
      return false
    }
    // 认证成功
    else {
      // 设置访问令牌
      token.set('accessToken', params.token, { format: 'jwt' })
      // 重定向至首页
      return { path: '/home', replace: true }
    }
  }

  // 没有访问令牌时前往 SSO
  if (!token.has('accessToken')) {
    alert('无权访问')
    return sso.gotoSSO()
  }
})
```
