import { defineConfig } from '@rhao/gen-index'

const CAPTURE_MIGRATE_VERSION_RE = /(?<=\/V)(\d+(\.\d+){0,2})$/

function sortMigrates(paths: string[]) {
  // 大版本号到小版本号排序
  return paths.sort((a, b) => {
    const va = a.match(CAPTURE_MIGRATE_VERSION_RE)
    const vb = b.match(CAPTURE_MIGRATE_VERSION_RE)
    return va && vb ? Number.parseFloat(vb[0]) - Number.parseFloat(va[0]) : 0
  })
}

export default defineConfig({
  dirs: [
    {
      input: 'src/plugins',
      outFile: '../Plugins.md',
      onlyFiles: true,
      genCode: (module) => {
        return `- ### [${module}](https://github.com/l246804/vue-app-sdk/wiki/${module})`
      },
      hooks: {
        contentGenerated(content, ctx) {
          ctx.content = `## 插件列表\n${content}`
        },
      },
    },

    {
      input: 'src/migrates',
      outFile: '../Migrates.md',
      onlyFiles: true,
      genCode: (module) => {
        return `- ### [${module}](https://github.com/l246804/vue-app-sdk/wiki/${module})`
      },
      hooks: {
        pathsResolved(paths, ctx) {
          ctx.paths = sortMigrates(paths)
        },
        contentGenerated(content, ctx) {
          ctx.content = `## 迁移指南\n${content}`
        },
      },
    },

    {
      input: 'src',
      outFile: '_Sidebar.md',
      genCode: (module) => {
        const arr = module.split('/')
        const level = arr.length - 1
        const name = arr.at(-1)!
        return `${Array(level).fill('  ')}- ##${Array(level).fill('#')} [${name}](https://github.com/l246804/vue-app-sdk/wiki/${name})`
      },
      hooks: {
        pathsResolved(paths, ctx) {
          ctx.paths = [
            // Home
            paths.find((p) => p.toLowerCase().includes('home'))!,

            // Plugins
            ...paths.filter((p) => p.toLowerCase().includes('plugins')),

            // Migrates
            ...sortMigrates(paths.filter((p) => p.toLowerCase().includes('migrates'))),
          ]
        },
        contentGenerated(content, ctx) {
          ctx.content = `${content}`
        },
      },
    },
  ],
})
