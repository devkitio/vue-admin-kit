/**
 * @file ESLint 扁平配置文件
 * @description vue-admin-kit 项目的 ESLint 9.x 扁平配置
 * @see https://eslint.org/docs/latest/use/configure/configuration-files-new
 *
 * 配置说明：
 * - 使用 ESLint 9.x 扁平配置格式（Flat Config）
 * - 集成 TypeScript、Vue 3、Prettier 支持
 * - 针对项目特点自定义规则
 */

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import pluginVue from "eslint-plugin-vue";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
  /**
   * 全局忽略配置
   * @description 指定不需要 ESLint 检查的目录
   * - dist/: 构建产物
   * - docs/: 文档目录
   * - examples/: 示例代码（开发调试用）
   * - tests/: 测试文件（有独立的测试规范）
   * - scripts/: 构建脚本
   * - node_modules/: 依赖包
   */
  {
    ignores: [
      "dist/",
      "docs/",
      "examples/",
      "tests/",
      "scripts/",
      "node_modules/",
    ],
  },

  /**
   * 基础规则集
   * @description 继承推荐的规则配置
   * - js.configs.recommended: ESLint 官方推荐的 JavaScript 规则
   * - tseslint.configs.recommended: TypeScript ESLint 推荐规则
   * - pluginVue.configs['flat/recommended']: Vue 3 推荐规则（扁平配置格式）
   */
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs["flat/recommended"],

  /**
   * Vue 单文件组件解析器配置
   * @description 配置 .vue 文件的解析方式
   * - 使用 typescript-eslint 解析器处理 <script> 块中的 TypeScript
   * - 启用 JSX 支持（用于渲染函数）
   */
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        // 使用 TypeScript 解析器解析 Vue 文件中的 <script> 块
        parser: tseslint.parser,
        ecmaFeatures: {
          // 启用 JSX 语法支持
          jsx: true,
        },
      },
    },
  },

  /**
   * 通用规则配置
   * @description 适用于所有 JS/TS/Vue 文件的规则
   */
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts,vue}"],
    languageOptions: {
      /**
       * 浏览器全局变量声明
       * @description 声明浏览器环境的全局变量，避免 'xxx is not defined' 错误
       * 'readonly' 表示这些变量只读，不允许重新赋值
       */
      globals: {
        // DOM 相关
        window: "readonly",
        document: "readonly",
        Element: "readonly",
        HTMLElement: "readonly",
        HTMLInputElement: "readonly",
        HTMLImageElement: "readonly",
        Node: "readonly",
        MouseEvent: "readonly",

        // 文件处理相关
        File: "readonly",
        Blob: "readonly",
        FormData: "readonly",
        Image: "readonly",

        // 工具函数
        console: "readonly",
        atob: "readonly",
        URL: "readonly",

        // 定时器相关
        setTimeout: "readonly",
        clearTimeout: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",

        // 其他 Web API
        ResizeObserver: "readonly",
        AbortController: "readonly",
      },
    },
    rules: {
      /**
       * TypeScript 规则
       */
      // 允许使用 any 类型（项目中有大量动态配置场景）
      "@typescript-eslint/no-explicit-any": "off",

      // 未使用变量警告，但允许以 _ 开头的变量（表示有意忽略）
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_", // 忽略以 _ 开头的函数参数
          varsIgnorePattern: "^_", // 忽略以 _ 开头的变量
          caughtErrorsIgnorePattern: "^_", // 忽略以 _ 开头的 catch 错误参数
        },
      ],

      /**
       * Vue 规则
       */
      // 允许单词组件名（如 Table、Input 等）
      "vue/multi-word-component-names": "off",

      // 允许使用保留的组件名
      "vue/no-reserved-component-names": "off",

      // 不强制要求 props 类型声明（使用 TypeScript 泛型定义）
      "vue/require-prop-types": "off",

      // 不强制要求 props 默认值（使用 withDefaults 处理）
      "vue/require-default-prop": "off",

      // 允许使用 v-html（SafeHtml 组件需要）
      "vue/no-v-html": "off",

      // 允许模板变量遮蔽（插槽作用域变量常见模式）
      "vue/no-template-shadow": "off",
    },
  },

  /**
   * 类型声明文件特殊规则
   * @description .d.ts 文件的特殊处理
   * - 类型声明文件中经常需要使用 any 类型
   */
  {
    files: ["**/*.d.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },

  /**
   * Prettier 兼容配置
   * @description 必须放在最后，用于关闭与 Prettier 冲突的 ESLint 规则
   * 代码格式化由 Prettier 负责，ESLint 只负责代码质量检查
   */
  eslintConfigPrettier
);
