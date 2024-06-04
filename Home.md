## `vue-app-sdk`

一款 `Vue` 应用功能开发集合，自身仅基于 `vue-router` 扩展不同应用场景下的通用功能，根据实际需求安装不同插件来满足各种场景下的敏捷开发。

### 安装

依赖于 `vue` 和 `vue-router`。

```shell
pnpm add vue vue-router vue-app-sdk
```

### 功能详情

[SDK - 核心功能](./Core.md)

### 内置插件

- [Animation - 转场动画管理](plugins/Animation.md)
- [KeepAlive - 路由缓存管理](plugins/KeepAlive.md)
- [RouterScroller - 路由滚动位置管理](plugins/RouterScroller.md)
- [Auth - 应用功能权限管理](plugins/Auth.md)
- [Page - 前后端标准化路由数据管理](plugins/Page.md)
- [SSO - 单点登录管理](plugins/SSO.md)
- [Tabs - 标签页列表管理](plugins/Tabs.md)
- [Token - 应用令牌信息管理](plugins/Token.md)

### 迁移指南

- [迁移至 V1](./migrates/V1.md)
- [迁移至 V2](./migrates/V2.md)
- [迁移至 V3](./migrates/V3.md)
