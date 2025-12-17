/*
 * @Date: 2025-11-07 09:29:39
 * @LastEditTime: 2025-12-16 17:39:09
 * @FilePath: /PageTemplate/vite.config.ts
 * @Description:
 */
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import UnoCSS from "unocss/vite";
import { resolve } from "path";

const isWatch = process.argv.includes("--watch");

// 外部依赖（所有第三方库都不打包，由宿主项目提供）
const external = [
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

export default defineConfig({
  plugins: [vue(), vueJsx(), UnoCSS()],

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
      formats: ["es"],
    },
    rollupOptions: {
      external,
      output: {
        globals: {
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
        assetFileNames: "vue-admin-kit.[ext]",
        banner: "/* vue-admin-kit | MIT License */",
      },
    },
    outDir: "dist",
    emptyOutDir: true,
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
