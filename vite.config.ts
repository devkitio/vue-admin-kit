import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import { resolve } from "path";

export default defineConfig({
  plugins: [vue(), vueJsx()],

  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
      "@/PageTemplate": resolve(__dirname, "src/PageTemplate"),
      "@/Table": resolve(__dirname, "src/Table"),
      "@/shared": resolve(__dirname, "src/shared"),
    },
  },

  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "PageTemplate",
      fileName: (format) => `page-template.${format}.js`,
    },
    rollupOptions: {
      // 确保外部化处理那些你不想打包进库的依赖
      external: [
        "vue",
        "element-plus",
        "vxe-table",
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
          "vxe-table": "VXETable",
          "@vueuse/core": "VueUse",
          dayjs: "dayjs",
          dompurify: "DOMPurify",
          "@element-plus/icons-vue": "ElementPlusIconsVue",
          "@wangeditor/editor": "WangEditor",
          "@wangeditor/editor-for-vue": "WangEditorForVue",
        },
      },
    },
    // 输出目录
    outDir: "dist",
    // 清空输出目录
    emptyOutDir: true,
    // 生成 sourcemap
    sourcemap: true,
  },
});
