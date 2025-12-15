/*
 * @Date: 2025-11-07 09:29:39
 * @LastEditTime: 2025-12-12 17:38:30
 * @FilePath: /ruoyi/PageTemplate/vite.config.ts
 * @Description:
 */
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import UnoCSS from "unocss/vite";
import { resolve } from "path";
import { lazyImport, VxeResolver } from "vite-plugin-lazy-import";

const isWatch = process.argv.includes("--watch");

export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    // UnoCSS 插件 - 将原子类编译到输出的 CSS 中
    UnoCSS(),
    lazyImport({
      resolvers: [
        VxeResolver({
          libraryName: "vxe-pc-ui",
        }),
        VxeResolver({
          libraryName: "vxe-table",
        }),
      ],
    }),
  ],

  // 开发服务器配置
  server: {
    port: 3000,
    open: true,
    host: true,
  },

  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },

  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "VueAdminKit",
      fileName: (format) => `vue-admin-kit.${format}.js`,
      // watch 模式只构建 es 格式，加快速度
      formats: isWatch ? ["es"] : ["es", "umd"],
    },
    rollupOptions: {
      // 确保外部化处理那些你不想打包进库的依赖
      external: [
        "vue",
        "element-plus",
        /^element-plus\/.*/, // 匹配所有 element-plus 子路径
        "@vueuse/core",
        "dayjs",
        "dompurify",
        "@element-plus/icons-vue",
        "@wangeditor/editor",
        "@wangeditor/editor-for-vue",
      ],
      output: {
        // 在 UMD 构建模式下为这些外部化的依赖提供一个全局变量
        globals: {
          vue: "Vue",
          "element-plus": "ElementPlus",
          "@vueuse/core": "VueUse",
          dayjs: "dayjs",
          dompurify: "DOMPurify",
          "@element-plus/icons-vue": "ElementPlusIconsVue",
          "@wangeditor/editor": "WangEditor",
          "@wangeditor/editor-for-vue": "WangEditorForVue",
        },
        // 使用命名导出，避免 default 导出警告
        exports: "named",
        // CSS 文件名
        assetFileNames: "vue-admin-kit.[ext]",
        // 为每个外部模块添加注释
        banner: "/* vue-admin-kit | MIT License */",
      },
    },
    // 输出目录
    outDir: "dist",
    // 清空输出目录
    emptyOutDir: true,
    // CSS 合并到一个文件
    cssCodeSplit: false,
    // 关闭 sourcemap（vite-plugin-lazy-import 不支持生成 sourcemap）
    // sourcemap: isWatch,
    sourcemap: false,

    // watch 模式跳过压缩，加快构建速度
    minify: isWatch ? false : "terser",
    terserOptions: isWatch
      ? undefined
      : {
          compress: {
            drop_console: true,
            drop_debugger: true,
            pure_funcs: ["console.log", "console.info"],
          },
          format: {
            comments: false,
          },
        },
    // chunk 大小警告限制
    chunkSizeWarningLimit: 1000,
  },

  // 优化依赖预构建
  optimizeDeps: {
    include: ["vue", "element-plus", "vxe-table"],
  },
});
