/*
 * @Date: 2025-11-07 09:29:39
 * @LastEditTime: 2025-12-15 16:51:10
 * @FilePath: /PageTemplate/vite.config.ts
 * @Description:
 */
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import UnoCSS from "unocss/vite";
import { resolve } from "path";
import { lazyImport, VxeResolver } from "vite-plugin-lazy-import";

const isWatch = process.argv.includes("--watch");
// 通过环境变量控制是否打包 vxe 依赖
const buildFull = process.env.BUILD_FULL === "true";

// full 版本只保留 vue 作为外部依赖
const fullExternal = ["vue"];

// 精简版的外部依赖（所有第三方库都不打包）
const liteExternal = [
  "vue",
  "element-plus",
  /^element-plus\/.*/,
  "@vueuse/core",
  /^@vueuse\/.*/,
  "dompurify",
  "@element-plus/icons-vue",
  "@wangeditor/editor",
  "@wangeditor/editor-for-vue",
  "vxe-pc-ui",
  /^vxe-pc-ui\/.*/,
  "vxe-table",
  /^vxe-table\/.*/,
  "xe-utils",
];

// 根据构建模式决定外部依赖
const external = buildFull ? fullExternal : liteExternal;

// 文件名后缀
const fileSuffix = buildFull ? ".full" : "";

export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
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
      fileName: (format) => `vue-admin-kit${fileSuffix}.${format}.js`,
      // 精简版只构建 ES 格式（避免 UMD 的 globals 警告），完整版构建两种格式
      formats: isWatch ? ["es"] : buildFull ? ["es", "umd"] : ["es"],
    },
    rollupOptions: {
      external,
      output: {
        globals: buildFull
          ? {
              vue: "Vue",
            }
          : {
              vue: "Vue",
              "element-plus": "ElementPlus",
              "@vueuse/core": "VueUse",
              dompurify: "DOMPurify",
              "@element-plus/icons-vue": "ElementPlusIconsVue",
              "@wangeditor/editor": "WangEditor",
              "@wangeditor/editor-for-vue": "WangEditorForVue",
              "vxe-pc-ui": "VxeUI",
              "vxe-table": "VxeTable",
              "xe-utils": "XEUtils",
            },
        exports: "named",
        assetFileNames: `vue-admin-kit${fileSuffix}.[ext]`,
        banner: "/* vue-admin-kit | MIT License */",
      },
    },
    outDir: "dist",
    // 只在第一次构建时清空目录
    emptyOutDir: !buildFull,
    cssCodeSplit: false,
    sourcemap: false,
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
    chunkSizeWarningLimit: 1000,
  },

  optimizeDeps: {
    include: ["vue", "element-plus", "vxe-table"],
  },
});
