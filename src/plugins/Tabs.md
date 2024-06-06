> 此插件基于 [Page](Page) 插件的数据结构实现，搭配 [KeepAlive](KeepAlive) 可支持标签页缓存功能！

## 功能清单

- [x] 自动收集标签页
- [x] 提供标签页辅助函数

## API

### 配置项

```ts
interface TabsOptions {
  /**
   * Window 对象
   * @default window
   */
  window?: Window
  /**
   * 是否持久化数据到 `storage` 中
   * @default true
   */
  persistent?: boolean
  /**
   * 存储中心，支持实现 `Storage` 接口的对象
   * @default window.localStorage
   */
  storage?: StorageLike
  /**
   * 持久化到存储中心的键
   * @default '__VUE_APP_SDK__TABS__'
   */
  storageKey?: string
  /**
   * 相同路由不同参数时处理标签页的模式
   * - `normal`: 普通模式，会打开相同路由不同参数的标签页
   * - `replace`: 替换模式，会先替换旧标签页为新标签页并激活
   * @default 'normal'
   */
  mode?: 'normal' | 'replace'
  /**
   * 是否缓存标签页，可单独设置 `PageMetadata.isKeepAlive` 缓存指定页面
   * @default true
   */
  keepAlive?: boolean
  /**
   * 是否在路由导航时自动收集标签页，设为 `true` 时将使用内置收集器进行收集
   * @default true
   */
  autoCollect?: MaybeRefOrGetter<boolean>
  /**
   * 页面元数据转为标签页属性
   * @param data 页面元数据
   */
  rawPageToTabPage?: (data: PageMetadata) => Omit<TabPage, 'id' | 'fullPath' | 'componentName'>
  /**
   * 是否为有效的页面元数据，指可以被转为标签页的元数据
   * @param data 页面元数据
   * @example
   * ```ts
   * const page: PageMetadata = {
   *   // ...
   *   isFull: true, // 全屏页面，不应被添加到标签页列表
   * }
   *
   * createTabs({
   *   // 排除全屏页面元数据
   *   isValidRawPage: (data) => !data.isFull
   * })
   * ```
   */
  isValidRawPage?: (data: PageMetadata) => boolean
  /**
   * 根据页面元数据添加标签页前的回调处理，若返回假值则取消添加
   */
  beforeAdd?: (page: PageMetadata) => Awaitable<void | boolean>
  /**
   * `mode` 设为 `replace` 时，替换标签页前的回调处理，根据返回结果进行处理
   */
  beforeReplace?: (newTabPage: TabPage, oldTabPage: TabPage) => Awaitable<TabsReplaceResult>
  /**
   * 移除标签页前的回调处理，若返回假值则取消移除
   */
  beforeRemove?: (tabPage: TabPage) => Awaitable<void | boolean>
  /**
   * 处理激活标签页为空的情况
   */
  processEmptyActive?: () => void
}
```

### 实例

```ts
interface Tabs {
  /**
   * 插件 ID
   */
  id: PluginID<Tabs>

  /**
   * 配置项
   */
  options: TabsOptions

  /**
   * 页面元数据转为标签页属性
   */
  readonly rawPageToTabPage: (data: PageMetadata) => Omit<TabPage, 'fullPath' | 'id' | 'componentName'>

  /**
   * 是否为有效的页面元数据
   */
  readonly isValidRawPage: (data: PageMetadata) => boolean

  /**
   * 标签页列表
   */
  pages: TabPage[]

  /**
   * 激活的标签页 ID
   */
  active: string

  /**
   * 激活的标签页
   */
  readonly activeTabPage: TabPage | undefined

  /**
   * 是否自动模式
   */
  readonly isAuto: boolean

  /**
   * 判断是否需要缓存标签页
   */
  isKeepAlive: (tagPage: { isKeepAlive?: boolean }) => boolean

  /**
   * 生成标签页 ID
   */
  generateID: (data: RouteForGenerableID | TabPageForGenerableID) => string

  /**
   * 切换自动模式
   * @param value 状态值
   */
  toggleAuto: (value?: boolean) => boolean

  /**
   * 启用自动模式
   */
  enableAuto: () => boolean

  /**
   * 禁用自动模式
   */
  disableAuto: () => boolean

  /**
   * 更新 KeepAlive 缓存
   */
  updateKeepAlive: () => Promise<void>

  /**
   * 设置标签页列表
   * @param pages 标签页列表
   */
  setTabPages: (pages: TabPage[]) => void

  /**
   * 根据页面元数据列表设置固定标签页列表
   * @param data 页面元数据列表
   */
  setAffixTabPagesByRawPages: (data: PageMetadata[]) => void

  /**
   * 更新标签页
   * @param target 可获取标签页 ID 的值
   * @param data 标签页属性
   */
  updateTabPage: (target: ResolvableIdType, data: Partial<UnsafeTabPage>) => void

  /**
   * 更新标签页的 `fullPath` 属性
   * @param data 路由数据
   * @param data.query `route.query`
   * @param data.params `route.params`
   * @param source 可获取标签页 ID 的值
   */
  updateFullPath: (
    data?: { query?: Record<string, any>, params?: Record<string, any> },
    source?: ResolvableIdType
  ) => void

  /**
   * 根据页面元数据更新标签页列表
   * @param data 页面元数据列表或映射
   */
  updateTabPagesByRawPages: (data: PageMetadata[] | Record<string, PageMetadata | undefined>) => void

  /**
   * 获取标签页 ID
   * @param value 可获取标签页 ID 的值
   * @returns 标签页 ID
   */
  resolveId: (value: ResolvableIdType) => string

  /**
   * 设置当前激活的标签页 ID
   * @param value 可获取标签页 ID 的值
   */
  setActive: (value: ResolvableIdType) => void

  /**
   * 根据路由创建标签页
   * @param route 路由
   * @returns 标签页
   */
  createTabPage: (route: RouteForGenerableID) => TabPage

  /**
   * 是否可以移除指定标签页
   * @param source 可获取标签页 ID 的值
   */
  canRemove: (source?: ResolvableIdType) => boolean
  /**
   * 是否可以移除非指定的其他非固定标签页
   * @param source 可获取标签页 ID 的值
   */
  canRemoveOther: (source?: ResolvableIdType) => boolean
  /**
   * 是否可以移除指定标签页的指定方向侧非固定标签页
   * @param side 方向侧
   * @param source 可获取标签页 ID 的值
   */
  canRemoveSide: (side: TabsSideType, source?: ResolvableIdType) => boolean
  /**
   * 是否可以移除全部非固定标签页
   */
  canRemoveAll: () => boolean

  /**
   * 尝试移除标签页列表
   * @param pages 标签页列表
   */
  tryRemoveTabPages: (pages: TabPage[]) => Promise<boolean>

  /**
   * 移除激活的标签页
   */
  removeActive: () => Promise<boolean>
  /**
   * 移除指定标签页
   * @param value 可获取标签页 ID 的值
   */
  removeOne: (value: ResolvableIdType) => Promise<boolean>
  /**
   * 移除指定标签页的指定方向侧非固定标签页
   * @param side 指定方向侧
   * @param source 可获取标签页 ID 的值
   */
  removeSide: (side: TabsSideType, source?: ResolvableIdType) => Promise<void>
  /**
   * 移除非指定的其他非固定标签页
   * @param source 可获取标签页 ID 的值
   */
  removeOther: (source?: ResolvableIdType) => Promise<void>
  /**
   * 移除全部非固定标签页
   * @param force 是否强制移除，将不会触发 `beforeRemove` 回调
   */
  removeAll: (force?: boolean) => Promise<void>

  /**
   * 匹配相同标签页
   * @param tabPage 标签页
   */
  matchSameTabPage: (tabPage: TabPage) => {
    /**
     * 模糊匹配结果（同 `pageId`）
     */
    fuzzy: TabPage[]
    /**
     * 精确匹配（同 `pageId`、`fullPath`）
     */
    exact: TabPage | undefined
  }

  /**
   * 根据路由添加标签页
   * @param route 路由
   */
  addOne: (route: RouteForGenerableID & { matched?: RouteLocationNormalized['matched'] }) => Promise<void>

  /**
   * 插件安装
   */
  install: (sdk: AppSDKInternalInstance) => Uninstall
}
```

## 初始化

```ts
import { TabsReplaceResult, createAppSDK, createTabs } from 'vue-app-sdk'

export const sdk = createAppSDK()

sdk.use(
  createTabs({
    // 使用替换模式
    mode: 'replace',

    // 自动收集标签页
    autoCollect: true,

    // 排除全屏页面
    isValidRawPage: (data) => !data.isFull,

    // 替换前置回调
    beforeReplace: async (tabPage) => {
      // 替换前确认
      const result = await ElMessageBox.confirm(
        `当前已存在【${tabPage.title}】页面，请选择打开方式？`,
        '提示',
        {
          confirmButtonText: '旧标签页',
          cancelButtonText: '新标签页',
          // 区分取消和关闭
          distinguishCancelAndClose: true,
          closeOnClickModal: false,
        }
      ).catch((result) => result)

      switch (result) {
        case 'confirm':
          return TabsReplaceResult.replace
        case 'cancel':
          return TabsReplaceResult.open
        default:
          return TabsReplaceResult.cancel
      }
    },
  })
)
```

## 使用方式

> 在调用 `sdk.cleanup()` 时自动清理标签页缓存。

### 标签页渲染

这里使用 `ElementPlus` 进行开发示范，其他组件库同理。

```html
<!-- layout/components/Tabs.vue -->
<script setup lang="ts">
import type { TabsPaneContext } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useAppSDK, TABS_ID } from 'vue-app-sdk'
import { useRoute } from 'vue-router'

const userStore = useUserStore()

const sdk = useAppSDK()
const tabs = sdk.getPlugin(TABS_ID)!

// 初始化标签页列表
initTabs()

const route = useRoute()
function initTabs() {
  // 没有标签页时初始化固定标签页
  if (tabs.pages.length === 0)
    tabs.setAffixTabPagesByRawPages(toValue(pages))

  // 没有激活页签时添加当前路由为激活页签
  if (!tabs.active)
    tabs.addOne(route)
}

// 处理标签页点击事件
function handleTabClick(tabItem: TabsPaneContext) {
  // 设置激活的标签页
  tabs.setActive(tabItem.paneName)
}
</script>

<template>
  <ElTabs
    v-model="tabs.active"
    type="card"
    @tab-click="handleTabClick"
    @tab-remove="tabs.removeOne"
  >
    <ElTabPane
      v-for="item in tabs.pages"
      :key="item.id"
      :label="item.title"
      :name="item.id"
      :closable="!item.isAffix"
    >
      <template #label>
        <ElText>
          <ElIcon class="el-icon--left">
            <Component :is="item.icon">
          </ElIcon>
          <span>{{ item.title }}</span>
        </ElText>
      </template>
    </ElTabPane>
  </ElTabs>
</template>
```

### 标签页操作

这里使用 `ElementPlus` 进行开发示范，其他组件库同理。

```html
<!-- layout/components/TabsMoreButton.vue -->
<script setup lang="ts">
import { ArrowDown } from '@element-plus/icons-vue'
import { useAppSDK, TABS_ID } from 'vue-app-sdk'

const tabs = useAppSDK().getPlugin(TABS_ID)!
</script>

<template>
  <ElDropdown
    class="more-button"
    trigger="click"
  >
    <ElButton
      class="trigger"
      :text="true"
    >
      <ElIcon :size="20">
        <ArrowDown />
      </ElIcon>
    </ElButton>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem
          :disabled="!tabs.canRemove()"
          @click="tabs.removeActive()"
        >
          关闭当前
        </ElDropdownItem>
        <ElDropdownItem
          :disabled="!tabs.canRemoveSide('left')"
          @click="tabs.removeBySide('left')"
        >
          关闭左侧
        </ElDropdownItem>
        <ElDropdownItem
          :disabled="!tabs.canRemoveSide('right')"
          @click="tabs.removeBySide('right')"
        >
          关闭右侧
        </ElDropdownItem>
        <ElDropdownItem
          divided
          :disabled="!tabs.canRemoveOther()"
          @click="tabs.removeOther()"
        >
          关闭其他
        </ElDropdownItem>
        <ElDropdownItem
          :disabled="!tabs.canRemoveAll()"
          @click="tabs.removeAll()"
        >
          全部关闭
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<style lang="scss" scoped>
.more-button {
  border-left: 1px solid var(--el-color-info-light-5);

  .trigger {
    width: 100%;
    height: 100%;
    border: none;
    border-radius: 0;
  }
}
</style>
```

后面只需调整 `Tabs.vue` 组件结合 `TabsMoreButton.vue` 即可！

### 动态开启标签页

```ts
// Main.vue
import { ref, watch } from 'vue'
import { TABS_ID, useAppSDK } from 'vue-app-sdk'

const tabs = useAppSDK().getPlugin(TABS_ID)!

// 启用标签页变量
const enableTabs = ref(true)
watch(enableTabs, (value) => {
  if (value) {
    // 启用时开启标签页的自动收集模式
    tabs.enableAuto()
  }
  else {
    // 关闭时禁用标签页的自动收集模式并强制清理所有的标签页数据
    tabs.disableAuto()
    tabs.removeAll(true)
  }
}, { immediate: true })
```

### 标签页缓存

依赖于 [KeepAlive](KeepAlive) 实现标签页的缓存管理，只需注册插件即可！
