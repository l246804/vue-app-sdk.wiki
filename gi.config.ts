import { defineConfig } from '@rhao/gen-index'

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
        contentGenerated(content, ctx) {
          ctx.content = `## 迁移指南\n${content}`
        },
      },
    },

    {
      input: 'src',
      outFile: '../_Sidebar.md',
      genCode: (module) => {
        const arr = module.split('/')
        const level = arr.length - 1
        const name = arr.at(-1)!
        return `${Array(level).fill('  ')}- ##${Array(level).fill('#')} [${name}](https://github.com/l246804/vue-app-sdk/wiki/${name})`
      },
      hooks: {
        pathsResolved(paths, ctx) {
          ctx.paths = [
            paths.find((p) => p.toLowerCase().includes('home'))!,
            ...paths.filter((p) => p.toLowerCase().includes('plugins')),
            ...paths.filter((p) => p.toLowerCase().includes('migrates')),
          ]
        },
        contentGenerated(content, ctx) {
          ctx.content = `${content}`
        },
      },
    },
  ],
})
