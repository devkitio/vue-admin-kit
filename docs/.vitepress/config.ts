import { defineConfig } from "vitepress";

// 本地开发时 base 为 "/"，生产构建时为 "/vue-admin-kit/"
// const base = process.env.NODE_ENV === "production" ? "/vue-admin-kit/" : "/";
const base = "/";

export default defineConfig({
  title: "vue-admin-kit",
  description: "企业级 Vue3 后台管理系统组件工具套件",
  lang: "zh-CN",
  base,

  head: [["link", { rel: "icon", type: "image/png", href: "/logo.png" }]],

  themeConfig: {
    logo: "/logo.png",
    nav: [
      { text: "指南", link: "/guide/getting-started", activeMatch: "/guide/" },
      {
        text: "组件",
        link: "/components/page-template",
        activeMatch: "/components/",
      },
      { text: "API", link: "/api/types", activeMatch: "/api/" },
      { text: "示例", link: "/examples/basic-crud", activeMatch: "/examples/" },
      { text: "更新日志", link: "/changelog" },
    ],

    sidebar: {
      "/guide/": [
        {
          text: "开始",
          items: [
            { text: "介绍", link: "/guide/introduction" },
            { text: "快速开始", link: "/guide/getting-started" },
            { text: "配置", link: "/guide/configuration" },
          ],
        },
        {
          text: "核心概念",
          items: [
            { text: "配置驱动", link: "/guide/config-driven" },
            { text: "字典管理", link: "/guide/dict-management" },
            { text: "权限控制", link: "/guide/permissions" },
          ],
        },
        {
          text: "进阶",
          items: [
            { text: "配置工具", link: "/guide/config-tools" },
            { text: "自定义适配器", link: "/guide/custom-adapters" },
            { text: "多表格场景", link: "/guide/multi-table" },
            { text: "OSS 文件上传", link: "/guide/oss-upload" },
            { text: "表格高度管理", link: "/guide/table-height" },
            { text: "文件工具", link: "/guide/file-tools" },
            { text: "响应式尺寸", link: "/guide/responsive-size" },
          ],
        },
        {
          text: "更多",
          items: [
            { text: "最佳实践", link: "/guide/best-practices" },
            { text: "迁移指南", link: "/guide/migration" },
            { text: "常见问题", link: "/guide/faq" },
          ],
        },
      ],
      "/components/": [
        {
          text: "布局组件",
          items: [
            { text: "PageTemplate", link: "/components/page-template" },
            { text: "Table", link: "/components/table" },
            { text: "Descriptions", link: "/components/descriptions" },
          ],
        },
        {
          text: "弹窗组件",
          items: [
            { text: "FormDialog", link: "/components/form-dialog" },
            { text: "DetailDialog", link: "/components/detail-dialog" },
            { text: "Drawer", link: "/components/drawer" },
          ],
        },
        {
          text: "表单控件",
          items: [
            { text: "表单控件概览", link: "/components/form-controls" },
            { text: "Upload", link: "/components/upload" },
            { text: "Editor", link: "/components/editor" },
            {
              text: "AddableInputGroup",
              link: "/components/addable-input-group",
            },
          ],
        },
        {
          text: "辅助组件",
          items: [
            { text: "DictTag", link: "/components/dict-tag" },
            { text: "SearchForm", link: "/components/search-form" },
            { text: "子组件导出", link: "/components/sub-components" },
          ],
        },
      ],
      "/api/": [
        {
          text: "API 参考",
          items: [
            { text: "导出清单", link: "/api/exports" },
            { text: "类型定义", link: "/api/types" },
            { text: "Hooks", link: "/api/hooks" },
            { text: "工具函数", link: "/api/utils" },
          ],
        },
      ],
      "/examples/": [
        {
          text: "示例",
          items: [
            { text: "基础 CRUD", link: "/examples/basic-crud" },
            { text: "完整示例", link: "/examples/full-example" },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/devkitio/vue-admin-kit" },
    ],

    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2025 devkitio",
    },

    search: {
      provider: "local",
    },

    outline: {
      level: [2, 3],
      label: "页面导航",
    },

    docFooter: {
      prev: "上一页",
      next: "下一页",
    },

    lastUpdated: {
      text: "最后更新于",
    },
  },
});
