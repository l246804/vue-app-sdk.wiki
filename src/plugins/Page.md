> 页面元数据管理器，抹平前后端开发时页面数据处理不一致问题，以标准化的数据结构来满足不同的应用。

## 功能清单

- [x] 支持异构数据转换为标准化页面元数据
- [x] 支持路由视图组件自动追加 `name`
- [x] 支持静态页面权限访问
- [x] 支持重置所有动态添加的路由
- [x] 提供常用辅助函数

## API

### 配置项

```ts
interface PageOptions {
  /**
   * 是否为移动端应用，设为 `true` 时在调用 `handleMenuClick` 时将禁用动画插件（若存在）的导航动画并使用 `router.replace` 跳转
   */
  isMobile?: MaybeRefOrGetter<boolean>
  /**
   * 跳转外链时若存在已打开的外链窗口是否重复使用进行跳转
   * @default false
   */
  linkSingleWindow?: boolean
  /**
   * 调用 `handleMenuClick` 时是否允许跳转外链，返回假值时走正常页面跳转，常用于页面内部自行处理外链渲染方式
   * @default (menu) => menu.link
   */
  allowLink?: (menu: PageMetadata) => boolean
  /**
   * 根据 `page.file` 获取真实组件
   * @example
   * ```ts
   * const page = createPage({ resolveComponent: (file) => () => import(`src/${file}.vue`) })
   *
   * const route = page.pageToRoute({ file: 'home/index' })
   * route.component // () => import('src/home/index.vue')
   */
  resolveComponent: (file: string, page: PageMetadata) => MaybeFn<Awaitable<RouteComponent>, []>
  /**
   * 校准不符合 `PageMetadata` 的元数据
   * @param data 不符合的元数据
   * @returns 符合的元数据
   *
   * @example
   * ```ts
   * // ❌ 不符合 PageMetadata 的元数据
   * { id: 1, routeName: 'home', routePath: '/home', sort: 0, ... }
   *
   * // 校准后 ↓
   *
   * // ✔️ 符合 PageMetadata 的元数据
   * { id: 1, name: 'home', path: '/home', index: 0, ... }
   * ```
   */
  calibrateMetadata?: (data: any) => PageMetadata
}
```

### 实例

```ts
interface Page {
  /**
   * 插件 ID
   */
  id: PluginID<Page>

  /**
   * 配置项
   */
  options: PageOptions

  /**
   * 校准页面元数据
   */
  readonly calibrateMetadata: (data: any) => PageMetadata

  /**
   * 是否允许跳转外链
   */
  readonly allowLink: (menu: PageMetadata) => boolean

  /**
   * 重置路由列表为初始创建路由器时传入的列表
   */
  resetRoutes: () => void

  /**
   * 获取路由上的页面元数据（浅拷贝）
   * @param data `route` 或 `route.meta`
   */
  getPageMetadata: (data: Pick<RouteRecordNormalized, 'meta'> | RouteMeta) => Partial<PageMetadata>

  /**
   * 将树形元数据列表扁平化为符合 `PageMetadata` 的页面元数据列表
   * @param data 树形元数据列表
   * @param options 配置项
   * @returns 扁平化的页面元数据列表
   */
  toFlattenPages: <T extends {}, Calibrate extends boolean = false>(data: T[], options?: Pick<ToTreeArrayOptions<never, never>, 'childrenKey'> & {
    /**
     * 是否克隆源数据，避免转换时影响到源数据
     * @default false
     */
    clone?: boolean | undefined
    /**
     * 是否校准元数据，数据格式不符合 `PageMetadata` 时可以设为 `true`
     * @default false
     */
    calibrate?: Calibrate | undefined
    /**
     * 是否补全路径，设为 `true` 后会对 `path` 进行拼接补全，可以在 `addRoute()` 时不受父子级限制
     * @default false
     */
    completePath?: boolean | undefined
  }) => Calibrate extends true ? PageMetadata[] : T[]

  /**
   * 将元数据列表转为符合 `PageMetaWithChildren` 的树形页面元数据列表
   * @param data 元数据列表
   * @param options 配置项
   * @param options.strict 严格模式，开启后将移除父子关联不存在的数据
   * @param options.clone 是否克隆源数据，避免转换时影响到源数据
   * @param options.calibrate 是否校准元数据，数据格式不符合 `PageMetadata` 时可以设为 `true`
   * @param options.completePath 是否补全路径，设为 `true` 后会对 `path` 进行拼接补全，可以在 `addRoute()` 时不受父子级限制
   * @returns 树形页面元数据列表
   */
  toTreePages: <T extends {}, Calibrate extends boolean = false>(data: T[], options?: {
    /**
     * 严格模式，开启后将移除父子关联不存在的数据
     */
    strict?: boolean | undefined
    /**
     * 是否克隆源数据，避免转换时影响到源数据
     * @default false
     */
    clone?: boolean | undefined
    /**
     * 是否校准元数据，数据格式不符合 `PageMetadata` 时可以设为 `true`
     * @default false
     */
    calibrate?: Calibrate | undefined
    /**
     * 是否补全路径，设为 `true` 后会对 `path` 进行拼接补全，可以在 `addRoute()` 时不受父子级限制
     * @default false
     */
    completePath?: boolean | undefined
  }) => Calibrate extends true ? PageMetadataWithChildren[] : WithChildren<T, 'children', false>[]

  /**
   * 父子关联页面元数据列表转为树形菜单列表，返回深克隆数据，与源数据不共用内存引用
   * @param pages 页面元数据列表
   * @param strict 严格模式
   * @returns 树形菜单元数据列表
   */
  toMenus: (pages: PageMetadata[], strict: boolean) => PageMetadataWithChildren[]

  /**
   * 指定角色列表是否可以访问页面
   * @param page 页面元数据
   * @param roleList 角色列表
   * @param strict 严格模式
   * @returns 是否可以访问页面
   */
  canVisitPage: (page: PageMetadata, roleList: RoleList, strict: boolean) => boolean

  /**
   * 过滤指定角色可以访问的页面元数据列表
   * @param pages 页面元数据列表
   * @param roleList 角色列表
   * @param strict 严格模式
   * @returns 可以访问的页面元数据列表
   */
  filterVisitPages: (pages: PageMetadata[], roleList: RoleList, strict: boolean) => PageMetadata[]

  /**
   * 创建不同场景下的页面元数据状态
   * @param pages 页面元数据列表
   * @param options 配置项
   */
  createStates: <T extends {}, ActiveMenu = string>(
    pages: MaybeRefOrGetter<T[]>,
    options: Pick<ToTreeArrayOptions<never, never>, 'childrenKey'> & {
    /**
     * `pages` 格式
     */
      format: MaybeRefOrGetter<'list' | 'tree'>
      /**
       * 严格模式，开启后扁平化列表转为树形列表时将移除父子关联不存在的数据
       */
      strict?: MaybeRefOrGetter<boolean> | undefined
      /**
       * 角色列表，用于过滤页面
       * @default []
       */
      roleList?: MaybeRefOrGetter<RoleList> | undefined
      /**
       * 严格访问模式，开启时若指定角色列表或页面角色列表为空时则不能访问页面
       * @default true
       */
      strictVisit?: MaybeRefOrGetter<boolean> | undefined
      /**
       * 角色过滤页面时是否子级优先
       * - `true`: 子级存在权限时父级必定存在
       * - `false`: 父级无权限时子级必定不存在
       * @default true
       */
      childrenFirst?: MaybeRefOrGetter<boolean> | undefined
      /**
       * 是否补全路径，设为 `true` 后会对 `path` 进行拼接补全，可以在 `addRoute()` 时不受父子级限制
       * @default true
       */
      completePath?: MaybeRefOrGetter<boolean> | undefined
      /**
       * 根据当前路由获取激活菜单标识
       * @default
       * ```ts
       * (route) => this.getPageMetadata(route).activeMenu || this.getPageMetadata(route).name || ''
       * ```
       */
      resolveActiveMenu?: ((route: RouteLocationNormalizedLoaded, states: {
        flattenPages: PageMetadata[]
        treePages: PageMetadataWithChildren[]
        visitablePages: PageMetadata[]
        visitableTreePages: PageMetadataWithChildren[]
        visitableMenus: PageMetadataWithChildren[]
        visitablePageMap: Record<PageMetadata['id'], PageMetadata>
        visitableTreeLinkMap: Record<PageMetadata['id'], PageMetadataWithChildren[]>
      }) => ActiveMenu) | undefined
    }) => {
    /**
     * 扁平化的页面元数据列表
     */
    flattenPages: import('vue').ShallowRef<PageMetadata[]>
    /**
     * 树形页面元数据列表
     */
    treePages: import('vue').ShallowRef<PageMetadataWithChildren[]>
    /**
     * 可访问的树形页面元数据列表
     */
    visitableTreePages: import('vue').ShallowRef<PageMetadataWithChildren[]>
    /**
     * 可访问的页面元数据列表
     */
    visitablePages: import('vue').ShallowRef<PageMetadata[]>
    /**
     * 可访问的页面元数据映射
     */
    visitablePageMap: import('vue').ShallowRef<Record<PageMetadata['id'], PageMetadata>>
    /**
     * 可访问的树形页面元数据链路映射
     */
    visitableTreeLinkMap: import('vue').ShallowRef<Record<PageMetadata['id'], PageMetadataWithChildren[]>>
    /**
     * 可访问的菜单页面元数据列表
     */
    visitableMenus: import('vue').ShallowRef<PageMetadataWithChildren[]>
    /**
     * 激活的菜单页面标识
     */
    activeMenu: import('vue').ComputedRef<ActiveMenu>
  }

  /**
   * 页面元数据转为路由配置
   * @param page 页面元数据
   * @param extraProps 路由额外参数
   * @param syncName 同步组件 `name` 为路由 `name`，可以更好的配合 `KeepAlive` 组件缓存
   * @returns 路由配置
   */
  pageToRoute: (
    page: PageMetadata,
    extraProps?: Omit<RouteRecordRaw, 'path' | 'name' | 'redirect' | 'component'>,
    syncName?: boolean | ((name: string, page: PageMetadata) => string)
  ) => RouteRecordRaw

  /**
   * 获取页面元数据设置的外链地址
   * @param page 页面元数据
   * @param selfLink 获取自身的外链地址（等同于 `page.link=true`）
   * @returns 外链地址
   *
   * @example
   * ```ts
   * resolveLink({ path: '/test', name: 'test', link: true })
   * // => '/test'
   *
   * resolveLink({ path: '/test', name: 'test', link: '//www.test.com' })
   * // => '//www.test.com'
   *
   * resolveLink({ path: '/test', name: 'test' })
   * // => ''
   *
   * resolveLink({ path: '/test/:id', name: 'test', routeParams: { id: 1 } }, true)
   * // => '/test/1'
   * ```
   */
  resolveLink: (page: PageMetadata, selfLink?: boolean) => string

  /**
   * 处理菜单点击，设置 `link` 时将会在客户端新标签页打开指定路由页或网站，
   * 在 `options.isMobile` 设为 `true` 时将禁用动画插件（若存在）的导航动画并使用 `router.replace` 跳转
   * @param menu 页面元数据
   * @param singleWindow 跳转外链时若存在已打开的外链窗口是否重复使用进行跳转
   */
  handleMenuClick: (menu: PageMetadata, singleWindow?: boolean | undefined) => void

  /**
   * 插件安装
   */
  install: (sdk: AppSDKInternalInstance) => () => void
}
```

## 初始化

```ts
// sdk.ts
import { createAppSDK, createPage } from 'vue-app-sdk'

// 导入视图模块
const modules = import.meta.glob([
  '@/views/**/*.vue',
  // 排除 components 下的 vue 文件
  '!**/components/**/*.vue',
])

export const sdk = createAppSDK()

sdk.use(
  createPage({
    // 根据 `file` 设置 `route.component`
    resolveComponent: (file) => modules[`./${file}.vue`],
    // 修正元数据结构，若为同构数据可忽略
    calibrateMetadata: (data) => data,
    // 仅大屏外链允许跳转至新标签页
    allowLink: (menu) => !!menu.link && !!menu.isFull,
  })
)
```

## 使用方式

> 推荐搭配 `pinia` 使用！

### 1. 创建静态页面元数据列表

> 若无需后端接口介入可自行创建前端静态元数据列表！

```ts
// assets/data/pages.ts
// 使用 unplugin-macros 时可以通过声明为编译宏减少运行时开销
// import { defineStaticPages } from 'vue-app-sdk' assert { type: 'macro' }

// 使用 `defineStaticPages` 可以为代码编辑器提供智能辅助提示，
// 并且该函数将自动补充父子页面关联关系（追加 id、parentId），用于统一前后端页面元数据格式
import { defineStaticPages } from 'vue-app-sdk'

export default defineStaticPages([
  // 子级菜单配置
  {
    // `route.path`
    path: '/home',

    // `route.name`，需保持唯一
    name: 'home',

    // 视图文件地址，搭配 `resolveComponent` 使用，若无时可不设置
    file: 'Home/index',

    // 页面标题
    title: '首页',
    // 国际化时可设置为对象形式，通过 translateText(title) 处理
    // title: { 'zh-cn': '首页', en: 'Home', },

    // `route.query`，支持 `JSON` 字符串
    routeQuery: {},
    // route.params，支持 `JSON` 字符串
    routeParams: {},

    // 需要挂载菜单时设为 true，可不设置
    isMenu: true,
    // PC 模式时用于判断页面是否需要保活，可不设置
    isKeepAlive: true,
    // PC 模式时用于固定到标签页上，可不设置
    isAffix: true,
    // PC 模式时在标签栏中保持唯一，可不设置
    isUniq: true,

    // 静态的允许访问的角色编码列表，不需要时参考以下两种方式：
    // 1. 设置为 '*'，允许任意用户访问
    // 2. createStates([], { createStates: false })，之后可不设置 `roleList`
    roleList: '*',

    // 菜单图标
    icon: 'MenuIcon',

    // 子级页面列表
    children: [
      {
        name: 'home-detail',
        path: 'detail/:time',
        file: 'Home/Detail/index',
        title: '首页详情',
        isKeepAlive: true,
        roleList: '*',

        // 子级非菜单页面时需要激活的菜单 `name`
        activeMenu: 'home',
      },
    ],
  },

  // 链接菜单配置
  {
    name: 'link',
    path: '/link',
    title: '外部链接',
    isMenu: true,
    roleList: '*',

    // 自身作为父级菜单时没有页面文件，可设置激活时重定向至子级菜单 `name`
    redirect: 'bing',

    children: [
      {
        name: 'bing',
        path: 'bing',

        // 设置链接地址，存在时将跳转至目标页面
        link: '//www.bing.com/',

        // 未设置 `isFull` 且在 `createPage({ allowLink: ... })` 拦截后，
        // 可通过 `file` 或 `redirect` 进入指定视图组件，自行处理外链显示方式
        file: 'IFrame/index',

        title: 'Bing 内嵌',
        isMenu: true,
        roleList: '*',
      },
    ],
  },

  // 非布局菜单配置
  {
    path: '/data-screen',
    name: 'data-screen',
    file: 'DataScreen/index',
    title: '数据大屏',
    isMenu: true,

    // 一般大屏页面需脱离管理应用的基础布局组件，可设置 `isFull` 进行标识
    isFull: true,
    // 设置自身页面作为外链跳转
    link: true,

    roleList: '*',
  },
])
```

### 2. 创建 `user.ts` 储存授权页面信息

```ts
// stores/user.ts
import { computed, ref } from 'vue'
import { PAGE_ID } from 'vue-app-sdk'
import { sdk } from '@/sdk'
import staticPages from '@/assets/data/pages'

const store = defineStore('auth', () => {
  // 源页面元数据列表
  const pages = ref([])
  // 模拟接口请求获取可访问的页面元数据列表
  const getVisitablePages = async () => {
    pages.value = await Promise.resolve(staticPages.slice(0))
  }

  const Page = sdk.getPlugin(PAGE_ID)!
  // 根据 pages 使用 createStates 快速创建不同场景下的页面元数据状态
  const {
    // 可访问的扁平化元数据列表
    visitablePages,
    // 可访问的树形元数据列表
    visitableTreePages,
    // 可访问的树形元数据链路映射
    visitableTreeLinkMap,
    // 可访问的树形菜单列表
    visitableMenus,
    // 当前激活的菜单
    activeMenu,
  } = Page.createStates(pages, {
    // 标明源数据格式，可选值：tree、list
    format: 'tree',

    // 子级列表属性名
    childrenKey: 'children',

    // 过滤权限时是否子级优先
    // - `true`: 子级存在权限时父级必定存在
    // - `false`: 父级无权限时子级必定不存在
    childrenFirst: true,

    // 补全 `path` 为绝对路径，可以在 `addRoute()` 时不受父子级限制
    completePath: true,

    // 当前登录角色权限列表，用来配合 `page.roleList` 过滤页面列表
    roleList: () => '*',

    // 根据当前路由获取激活菜单标识
    resolveActiveMenu: (route, { visitableTreeLinkMap }) => {
      const metadata = Page.getPageMetadata(route)
      const id = metadata.id
      const activeMenu = metadata.activeMenu
      const routeName = (route.name || '') as string

      // 存在 `activeMenu` 时直接返回
      if (activeMenu)
        return activeMenu

      // `id` 为空时返回路由名称
      if (id == null)
        return routeName

      // 基于可访问树链路映射查询最近的菜单节点并返回其路由名称
      const links = visitableTreeLinkMap[id]
      for (let i = links.length - 1; i >= 0; i--) {
        const node = links[i]
        if (node.isMenu)
          return node.name
      }

      // 未找到时返回路由名称
      return routeName
    }
  })

  // 手动指定默认页
  const DEFAULT_PAGE = ''
  /** 默认页面 name */
  const defaultPage = computed(() => {
    return DEFAULT_PAGE || visitableTreePages.value[0]?.name
  })

  // ...

  return {
    // 导出会用到的数据
    /** 可访问的页面列表 */
    visitablePages,
    /** 可访问的树形页面链路映射 */
    visitableTreeLinkMap,
    /** 可访问的菜单列表 */
    visitableMenus,
    /** 当前激活的菜单 */
    activeMenu,
    /** 默认页面标识 */
    defaultPage,

    /** 获取登录用户信息 */
    getUserInfo,
    /** 获取登录用户可访问的页面列表 */
    getVisitablePages,

    // ...
  }
})

export function useUserStore() {
  // https://pinia.web3doc.top/core-concepts/outside-component-usage.html
  return store(pinia)
}
```

### 3. 动态注册路由数据

```ts
// router/index.ts

// ...

export const router = createRouter({
  routes: [
    // 注册静态布局页
    {
      // 尽量起一个不会冲突的名字，由于子级 `path` 会被补全为绝对路径，这里不会显示在地址栏
      path: '/normalLayout',
      name: 'layout',
      component: () => import('@/layout/index.vue'),
      // 子级设置为空数组，后续动态挂载路由列表
      children: [],
    },
  ]
})

// 重置路由
export function resetRouter() {
  // 将会重置所有动态加载的路由
  sdk.getPlugin(PAGE_ID)!.resetRoutes()
}

router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

  // 没有可访问页面时请求数据并挂载动态路由
  if (!userStore.visitablePages.length) {
    await userStore.getVisitablePages()

    // 请求后仍然无可访问页面则提示并返回
    if (userStore.visitablePages.length === 0) {
      alert('当前账号无任何页面权限，请联系管理员！')
      return Promise.reject(new Error('No Permission!'))
    }

    // 注册可访问路由
    const page = sdk.getPlugin(PAGE_ID)!
    userStore.visitablePages.forEach((item) => {
      if (item.isFull) {
        // 注册全局页面
        router.addRoute(page.pageToRoute(item, { props: true }))
      }
      else {
        // 注册布局页面
        router.addRoute('layout', page.pageToRoute(item, { props: true }))
      }
    })

    // 替换目标路由
    return { ...to, replace: true }
  }

  // 重定向至默认页
  if (to.path === '/' || ['layout'].includes(to.name as string)) {
    return {
      name: userStore.defaultPage,
      query: to.query,
      params: to.params,
      replace: true,
    }
  }
})
```

### 4. 渲染菜单

这里使用 `ElementPlus` 进行开发示范，其他组件库同理。

1. 创建递归子菜单组件

```html
<!-- layout/components/ReMenuItem.vue -->
<script setup lang="ts">
import type { PageMetadataWithChildren } from 'vue-app-sdk'
import { useAppSDK, PAGE_ID } from 'vue-app-sdk'

defineProps<{
  // 由于 `ElementPlus` 的 `ElMenu` 组件会获取插槽虚拟节点列表，
  // 在水平时处理宽度溢出问题，所以这里仅接收单个菜单配置进行渲染
  menu: PageMetadataWithChildren
}>()

const page = useAppSDK().getPlugin(PAGE_ID)!

function handleMenuClick(menu: PageMetadataWithChildren) {
  // 直接使用提供的函数处理点击事件
  page.handleMenuClick(menu)
}
</script>

<template>
  <!-- 若存在子级列表时使用 `ElSubMenu` 渲染父级，之后递归渲染子级 -->
  <template v-if="menu.children">
    <ElSubMenu
      :index="menu.name"
      class="re-sub-menu"
    >
      <template #title>
        <div>{{ menu.title }}</div>
      </template>
      <ReMenuItem
        v-for="item in menu.children"
        :key="item.id"
        :menu="item"
      />
    </ElSubMenu>
  </template>
  <template v-else>
    <!-- 渲染子级菜单 -->
    <ElMenuItem
      class="re-menu-item"
      :index="menu.name"
      @click="handleMenuClick(menu)"
    >
      <template #title>
        <div>{{ menu.title }}</div>
      </template>
    </ElMenuItem>
  </template>
</template>
```

2. 创建菜单组件

```html
<!-- layout/components/Menu.vue -->
<script setup lang="ts">
import ReMenuItem from './ReMenuItem.vue'
import { useUserStore } from '@/stores/user'

const authStore = useUserStore()
</script>

<template>
  <ElMenu
    mode="vertical"
    :router="false"
    :default-active="userStore.activeMenu"
  >
    <!-- 遍历 menus 渲染递归子菜单组件 -->
    <ReMenuItem
      v-for="item in userStore.visitableMenus"
      :key="item.id"
      :menu="item"
    />
  </ElMenu>
</template>
```

### 5. 渲染面包屑导航

这里使用 `ElementPlus` 进行开发示范，其他组件库同理。

```html
<!-- layout/components/Breadcrumb.vue -->
<script setup lang="ts">
import type { PageMetadata } from 'vue-app-sdk'
import { PAGE_ID, useAppSDK } from 'vue-app-sdk'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const page = useAppSDK().getPlugin(PAGE_ID)!
const userStore = useUserStore()

const breadcrumbList = computed(() => {
  // 根据当前路由元数据的 id 获取授权页面树形节点链路
  return userStore.visitableTreeLinkMap[page.getPageMetadata(route).id!] || []
})

function onBreadcrumbClick(item: PageMetadata, index: number) {
  // 如果是末级节点则跳过点击
  if (index === breadcrumbList.value.length - 1) return
  // 直接使用 Page 提供的函数处理点击
  page.handleMenuClick(item)
}
</script>

<template>
  <ElBreadcrumb>
    <ElBreadcrumbItem
      v-for="(item, index) in breadcrumbList"
      :key="item.id"
    >
      <ElLink
        :underline="false"
        @click="onBreadcrumbClick(item, index)"
      >
        <ElText>{{ item.title }}</ElText>
      </ElLink>
    </ElBreadcrumbItem>
  </ElBreadcrumb>
</template>
```

## 适配后端开发

适配后端开发时只需将 `user.ts` 中的获取页面数据函数替换为真实接口，并在 `createPage()` 时定义 `calibrateMetadata()` 将接口数据转换为标准化的页面元数据即可。

## 国际化开发

> 一般都会采用 `vue-i18n` 作为国际化的工具，这里仅提供该方案的示例代码，逻辑较为简单，也可自行实现。

```ts
// i18n.ts
import { createTranslator } from 'vue-app-sdk'

export const i18n = createI18n({
  // ...
})

/**
 * 根据默认语言创建本地翻译函数，用于处理动态国际化文本
 *
 * @example
 * ```ts
 * // locale.ts
 * export const translateText = createTranslator(() => i18n.value.locale.value)
 *
 * // menu.ts
 * const menu = { title: '菜单' }
 * translateText(menu.title) // '菜单'
 *
 * const menu = { title: { 'zh-cn': '菜单', en: 'Menu' } }
 * translateText(menu.title) // i18n.global.locale 为 `zh-cn` 时为 '菜单'，`en` 时为 'Menu'
 *
 * // alert.ts
 * alert(translateText({ 'zh-cn': '这是中文警告！', en: 'This is a warning in English!' }))
 *
 * // menu.vue
 * const menu = { title: { 'zh-cn': '菜单', en: 'Menu' } }
 * const menuTitle = computed(() => translateText(menu.title)) // 支持响应式动态变更
 * ```
 */
export const translateText = createTranslator(i18n)
```

以子菜单渲染为例：

```diff
<template>
  <!-- 若存在子级列表时使用 `ElSubMenu` 渲染父级，之后递归渲染子级 -->
  <template v-if="menu.children">
    <ElSubMenu
      :index="menu.name"
      class="re-sub-menu"
    >
      <template #title>
-        <div>{{ menu.title }}</div>
+        <div>{{ translateText(menu.title) }}</div>
      </template>
      <ReMenuItem
        v-for="item in menu.children"
        :key="item.id"
        :menu="item"
      />
    </ElSubMenu>
  </template>
  <template v-else>
    <!-- 渲染子级菜单 -->
    <ElMenuItem
      class="re-menu-item"
      :index="menu.name"
      @click="handleMenuClick(menu)"
    >
      <template #title>
-        <div>{{ menu.title }}</div>
+        <div>{{ translateText(menu.title) }}</div>
      </template>
    </ElMenuItem>
  </template>
</template>
```
