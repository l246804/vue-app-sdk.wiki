提供单点登录辅助函数。

## 安装方式

```ts
import { createAppSDK, createSSO } from 'vue-app-sdk'

export const SDK = createAppSDK({
  plugins: [
    createSSO({
      // 待验证参数列表
      verifyParams: ['access_token'],

      // 待验证参数长度，默认为：new Set(verifyParams).size
      // verifyLength: 1,

      // 获取 SSO 资源地址
      resolveSSOUri: (redirectUri) => `https://xxx.com?redirect_uri=${redirectUri}`,

      // 识别认证结果，默认为：() => ({ error: false, data: '' })
      identifyResult: (params) => {
        return {
          error: false,
          data: params.access_token
        }
      },
    }),
  ],
})
```

## 使用方式

> SSO 的验证和处理推荐在 `vue-router` 的前置守卫中处理。

```ts
// router/index.ts
import { SDK } from '@/plugins/sdk'

// ...

router.beforeEach(async (to, from, next) => {
  // ...

  if (SDK.sso.isFromSSO(to)) {
    // data 为 identifyResult 中识别的数据
    const { error, data, params } = SDK.sso.verifyResult(to)
    if (error) {
      alert(data || '授权失败')
      // 重新前往 SSO 授权页
      SDK.sso.gotoSSO()
      return Promise.reject(new Error(data || 'Authorization error'))
    }
    else {
      localStorage.setItem('accessToken', params.access_token)
      return next({ path: '/', replace: true })
    }
  }

  if (!localStorage.getItem('accessToken')) {
    alert('无权访问')
    return SDK.sso.gotoSSO()
  }

  // 如果目标路径是根路径则跳转至首页
  if (to.path === '/') {
    return next({
      name: 'home',
      path: '/home',
      replace: true
    })
  }

  return next()
})
```
