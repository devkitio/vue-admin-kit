# 导出清单

本文档列出 `vue-admin-kit` 包导出的所有方法、变量和类型。

## 组件

### 核心组件

| 导出名                                           | 类型 | 说明                     |
| ------------------------------------------------ | ---- | ------------------------ |
| [`PageTemplate`](../components/page-template.md) | 组件 | 核心 CRUD 页面模板组件   |
| [`Table`](../components/table.md)                | 组件 | VXE-Table 封装的表格组件 |
| [`Descriptions`](../components/descriptions.md)  | 组件 | 数据展示组件             |
| [`SearchForm`](../components/search-form.md)     | 组件 | 搜索表单组件             |

### 弹窗组件

| 导出名                                                                          | 类型 | 说明             |
| ------------------------------------------------------------------------------- | ---- | ---------------- |
| [`FormDialog`](../components/form-dialog.md)                                    | 组件 | 表单弹窗组件     |
| [`DetailDialog`](../components/detail-dialog.md)                                | 组件 | 详情弹窗组件     |
| [`Drawer`](../components/drawer.md)                                             | 组件 | 抽屉组件         |
| [`FileListDialog`](../components/sub-components.md#filelistdialog-文件列表弹窗) | 组件 | 文件列表弹窗组件 |

### 表单控件

| 导出名                                                                 | 类型 | 说明               |
| ---------------------------------------------------------------------- | ---- | ------------------ |
| [`Input`](../components/form-controls.md#input-输入框)                 | 组件 | 输入框控件         |
| [`InputGroup`](../components/form-controls.md#inputgroup-输入组)       | 组件 | 输入框组控件       |
| [`AddableInputGroup`](../components/addable-input-group.md)            | 组件 | 可添加的输入框组   |
| [`Number`](../components/form-controls.md#number-数字输入)             | 组件 | 数字输入框控件     |
| [`Select`](../components/form-controls.md#select-下拉选择)             | 组件 | 选择器控件         |
| [`SelectChange`](../components/form-controls.md#selectchange-搜索选择) | 组件 | 联动选择器控件     |
| [`Radio`](../components/form-controls.md#radio-单选)                   | 组件 | 单选框控件         |
| [`Date`](../components/form-controls.md#date-日期选择)                 | 组件 | 日期选择器控件     |
| [`Time`](../components/form-controls.md#time-时间选择)                 | 组件 | 时间选择器控件     |
| [`Textarea`](../components/form-controls.md#textarea-多行输入)         | 组件 | 文本域控件         |
| [`Upload`](../components/upload.md)                                    | 组件 | 文件上传控件       |
| [`UploadCard`](../components/upload.md)                                | 组件 | 卡片式上传控件     |
| [`WangeEitor`](../components/editor.md)                                | 组件 | 富文本编辑器控件   |
| [`Line`](../components/form-controls.md#line-分割线)                   | 组件 | 分割线控件         |
| [`SafeHtml`](../components/sub-components.md#辅助组件)                 | 组件 | 安全 HTML 渲染控件 |

### 辅助组件

| 导出名                                                   | 类型 | 说明         |
| -------------------------------------------------------- | ---- | ------------ |
| [`DictTag`](../components/dict-tag.md)                   | 组件 | 字典标签组件 |
| [`DictHelper`](../components/sub-components.md#辅助组件) | 组件 | 字典辅助组件 |

## Hooks

### 状态管理

| 导出名                                                      | 类型 | 说明                |
| ----------------------------------------------------------- | ---- | ------------------- |
| [`useState`](./hooks.md#usestate)                           | Hook | 页面状态管理 Hook   |
| [`useDialog`](./hooks.md#usedialog)                         | Hook | 对话框状态管理 Hook |
| [`usePackageAppConfig`](./hooks.md#usepackageappconfig)     | Hook | 用户偏好设置 Hook   |
| [`usePageTemplateConfig`](./hooks.md#usepagetemplateconfig) | Hook | 全局配置获取 Hook   |

### 字典相关

| 导出名                                  | 类型 | 说明                  |
| --------------------------------------- | ---- | --------------------- |
| [`useDict`](./hooks.md#usedict)         | Hook | 字典数据获取 Hook     |
| [`useDictReactive`](./hooks.md#usedict) | Hook | 响应式字典数据 Hook   |
| [`useDictLabel`](./hooks.md#usedict)    | Hook | 获取字典标签 Hook     |
| [`useDictOptions`](./hooks.md#usedict)  | Hook | 获取字典选项 Hook     |
| [`useDictTagType`](./hooks.md#usedict)  | Hook | 获取字典标签类型 Hook |

### 表格相关

| 导出名                                                      | 类型 | 说明               |
| ----------------------------------------------------------- | ---- | ------------------ |
| [`useTableHeight`](./hooks.md#usetableheight)               | Hook | 表格高度管理 Hook  |
| [`useTableHeightEmitter`](./hooks.md#usetableheightemitter) | Hook | 表格高度事件发射器 |

### 操作辅助

| 导出名                                            | 类型 | 说明          |
| ------------------------------------------------- | ---- | ------------- |
| [`useConfirmAction`](./hooks.md#useconfirmaction) | Hook | 确认操作 Hook |

## 工具函数

### 配置定义函数

| 导出名                                                | 类型 | 说明                      |
| ----------------------------------------------------- | ---- | ------------------------- |
| [`defineSearchConfig`](./utils.md#配置定义函数)       | 函数 | 定义搜索配置（类型安全）  |
| [`defineFormConfig`](./utils.md#配置定义函数)         | 函数 | 定义表单配置（类型安全）  |
| [`defineColumnsConfig`](./utils.md#配置定义函数)      | 函数 | 定义列配置（类型安全）    |
| [`defineOptionsColumns`](./utils.md#配置定义函数)     | 函数 | 定义操作列配置            |
| [`defineApiConfig`](./utils.md#配置定义函数)          | 函数 | 定义 API 配置（类型安全） |
| [`definePermissions`](./utils.md#配置定义函数)        | 函数 | 定义权限配置（类型安全）  |
| [`defineTableOperations`](./utils.md#配置定义函数)    | 函数 | 定义表格工具栏操作        |
| [`defineOperateColumns`](./utils.md#配置定义函数)     | 函数 | 定义行操作按钮            |
| [`defineDescriptionsConfig`](./utils.md#配置定义函数) | 函数 | 定义描述列表配置          |

### 列配置工具

| 导出名                                           | 类型 | 说明               |
| ------------------------------------------------ | ---- | ------------------ |
| [`col`](./utils.md#列配置工具)                   | 函数 | 创建列配置项       |
| [`getColumnConfig`](./utils.md#列配置工具)       | 函数 | 获取已注册的列配置 |
| [`withUnit`](./utils.md#列配置工具)              | 函数 | 为列添加单位格式化 |
| [`baseColumnConfigs`](./utils.md#基础配置导出)   | 对象 | 基础列配置集合     |
| [`registerColumnConfig`](./utils.md#列配置工具)  | 函数 | 注册单个列配置     |
| [`registerColumnConfigs`](./utils.md#列配置工具) | 函数 | 批量注册列配置     |
| [`clearColumnConfigs`](./utils.md#列配置工具)    | 函数 | 清空列配置         |

### 表单配置工具

| 导出名                                           | 类型 | 说明                 |
| ------------------------------------------------ | ---- | -------------------- |
| [`formCol`](./utils.md#表单配置工具)             | 函数 | 创建表单配置项       |
| [`getFormConfig`](./utils.md#表单配置工具)       | 函数 | 获取已注册的表单配置 |
| [`baseFormConfigs`](./utils.md#基础配置导出)     | 对象 | 基础表单配置集合     |
| [`registerFormConfig`](./utils.md#表单配置工具)  | 函数 | 注册单个表单配置     |
| [`registerFormConfigs`](./utils.md#表单配置工具) | 函数 | 批量注册表单配置     |
| [`clearFormConfigs`](./utils.md#表单配置工具)    | 函数 | 清空表单配置         |

### 搜索配置工具

| 导出名                                             | 类型 | 说明                 |
| -------------------------------------------------- | ---- | -------------------- |
| [`searchCol`](./utils.md#搜索配置工具)             | 函数 | 创建搜索配置项       |
| [`getSearchConfig`](./utils.md#搜索配置工具)       | 函数 | 获取已注册的搜索配置 |
| [`baseSearchConfigs`](./utils.md#基础配置导出)     | 对象 | 基础搜索配置集合     |
| [`registerSearchConfig`](./utils.md#搜索配置工具)  | 函数 | 注册单个搜索配置     |
| [`registerSearchConfigs`](./utils.md#搜索配置工具) | 函数 | 批量注册搜索配置     |
| [`clearSearchConfigs`](./utils.md#搜索配置工具)    | 函数 | 清空搜索配置         |

### 条件显示函数

| 导出名                                  | 类型 | 说明                         |
| --------------------------------------- | ---- | ---------------------------- |
| [`showWhen`](./utils.md#条件显示函数)   | 函数 | 单条件显示（字段等于某值）   |
| [`showWhenIn`](./utils.md#条件显示函数) | 函数 | 多值匹配显示（字段在数组中） |
| [`showAll`](./utils.md#条件显示函数)    | 函数 | AND 组合（所有条件满足）     |
| [`showAny`](./utils.md#条件显示函数)    | 函数 | OR 组合（任一条件满足）      |

### 操作辅助工具

| 导出名                                      | 类型 | 说明             |
| ------------------------------------------- | ---- | ---------------- |
| [`confirmAction`](./utils.md#确认操作)      | 函数 | 确认操作函数     |
| [`createStatusToggle`](./utils.md#确认操作) | 函数 | 创建状态切换函数 |

### 响应处理工具

| 导出名                                      | 类型 | 说明               |
| ------------------------------------------- | ---- | ------------------ |
| [`formatterRes`](./utils.md#响应格式化)     | 函数 | 格式化单条响应数据 |
| [`formatterListRes`](./utils.md#响应格式化) | 函数 | 格式化列表响应数据 |
| [`checkRes`](./utils.md#响应格式化)         | 函数 | 检查响应结果       |

### 验证工具

| 导出名                                  | 类型 | 说明           |
| --------------------------------------- | ---- | -------------- |
| [`isPathMatch`](./utils.md#验证工具)    | 函数 | 路径匹配检查   |
| [`isHttp`](./utils.md#验证工具)         | 函数 | HTTP 链接检查  |
| [`isExternal`](./utils.md#验证工具)     | 函数 | 外部链接检查   |
| [`validURL`](./utils.md#验证工具)       | 函数 | URL 格式验证   |
| [`validEmail`](./utils.md#验证工具)     | 函数 | 邮箱格式验证   |
| [`validPhone`](./utils.md#验证工具)     | 函数 | 手机号格式验证 |
| [`validLowerCase`](./utils.md#验证工具) | 函数 | 小写字母验证   |
| [`validUpperCase`](./utils.md#验证工具) | 函数 | 大写字母验证   |
| [`validAlphabets`](./utils.md#验证工具) | 函数 | 字母验证       |
| [`isString`](./utils.md#验证工具)       | 函数 | 字符串类型检查 |
| [`isArray`](./utils.md#验证工具)        | 函数 | 数组类型检查   |
| [`isEmpty`](./utils.md#验证工具)        | 函数 | 空值检查       |
| [`isNotEmpty`](./utils.md#验证工具)     | 函数 | 非空检查       |

### 文件工具

| 导出名                                         | 类型 | 说明               |
| ---------------------------------------------- | ---- | ------------------ |
| [`downloadFile`](./utils.md#文件工具)          | 函数 | 文件下载           |
| [`handleFileChangeExcel`](./utils.md#文件工具) | 函数 | Excel 文件选择处理 |

### 权限工具

| 导出名                                                | 类型 | 说明           |
| ----------------------------------------------------- | ---- | -------------- |
| [`vHasPermi`](./utils.md#权限检查)                    | 指令 | 权限检查指令   |
| [`vHasRole`](./utils.md#权限检查)                     | 指令 | 角色检查指令   |
| [`configurePermissionDirective`](./utils.md#权限检查) | 函数 | 配置权限指令   |
| [`registerPermissionDirectives`](./utils.md#权限检查) | 函数 | 注册权限指令   |
| [`hasPermission`](./utils.md#权限检查)                | 函数 | 编程式权限检查 |
| [`hasRole`](./utils.md#权限检查)                      | 函数 | 编程式角色检查 |

### 字典管理

| 导出名                                        | 类型 | 说明                             |
| --------------------------------------------- | ---- | -------------------------------- |
| [`DictManager`](./utils.md#字典管理)          | 类   | 字典管理器类                     |
| [`getDictManager`](./utils.md#字典管理)       | 函数 | 获取字典管理器实例               |
| [`resetDictManager`](./utils.md#字典管理)     | 函数 | 重置字典管理器                   |
| [`getCustomAdapter`](./utils.md#字典管理)     | 函数 | 获取自定义适配器                 |
| [`getAllCustomAdapters`](./utils.md#字典管理) | 函数 | 获取所有自定义适配器             |
| [`hasCustomAdapter`](./utils.md#字典管理)     | 函数 | 检查是否有自定义适配器           |
| [`getDictLabel`](./hooks.md#usedict)          | 函数 | 获取字典标签（同步）             |
| [`getDictLabels`](./hooks.md#usedict)         | 函数 | 获取多个字典标签                 |
| [`preloadDicts`](./hooks.md#usedict)          | 函数 | 预加载字典                       |
| [`clearDictCache`](./hooks.md#usedict)        | 函数 | 清空字典缓存                     |
| [`isDictLoaded`](./hooks.md#usedict)          | 函数 | 检查字典是否已加载               |
| [`areDictsLoaded`](./hooks.md#usedict)        | 函数 | 检查多个字典是否已加载           |
| [`isDictDataOption`](./types.md#类型守卫函数) | 函数 | 类型守卫：检查是否为字典数据选项 |
| [`isDictLoadResult`](./types.md#类型守卫函数) | 函数 | 类型守卫：检查是否为字典加载结果 |

### DOM 工具

| 导出名                                    | 类型 | 说明                                      |
| ----------------------------------------- | ---- | ----------------------------------------- |
| [`isElementVisible`](./utils.md#dom-工具) | 函数 | 检查 DOM 元素是否可见（支持 v-show 场景） |

## 全局配置

| 导出名                                                      | 类型 | 说明                     |
| ----------------------------------------------------------- | ---- | ------------------------ |
| `setupPageTemplate`                                         | 函数 | 初始化 PageTemplate 配置 |
| [`providePageTemplateConfig`](./utils.md#配置管理函数)      | 函数 | 提供 PageTemplate 配置   |
| [`usePageTemplateConfig`](./hooks.md#usepagetemplateconfig) | 函数 | 使用 PageTemplate 配置   |
| [`resetPageTemplateConfig`](./utils.md#配置管理函数)        | 函数 | 重置 PageTemplate 配置   |

## 默认导出

| 导出名    | 类型 | 说明                          |
| --------- | ---- | ----------------------------- |
| `default` | 插件 | Vue 插件，包含 `install` 方法 |

---

## 类型导出

以下类型通过 `export type` 从包中导出，可直接导入使用。

### 全局配置类型

| 类型名                                                            | 说明                  |
| ----------------------------------------------------------------- | --------------------- |
| [`PageTemplateConfig`](./types.md#pagetemplate-配置类型)          | PageTemplate 全局配置 |
| [`PageTemplateDependencies`](./types.md#pagetemplatedependencies) | 依赖配置              |
| [`PageTemplateDictOptions`](./types.md#pagetemplatedictOptions)   | 字典配置选项          |
| [`PageTemplateUIOptions`](./types.md#pagetemplateuioptions)       | UI 配置选项           |
| [`FormItemSizeType`](./types.md#pagetemplateuioptions)            | 表单项尺寸类型        |

### 组件配置类型

| 类型名                                                  | 说明                    |
| ------------------------------------------------------- | ----------------------- |
| [`SearchConfigItem`](./types.md#searchconfigitem)       | 搜索配置项              |
| [`FormConfigItem`](./types.md#formconfigitem)           | 表单配置项              |
| `FormDialogConfigItem`                                  | 表单弹窗配置项          |
| [`ColumnConfigItem`](./types.md#columnconfigitem)       | 列配置项                |
| `PermissionConfig`                                      | 权限配置                |
| `BaseConfigItem`                                        | 基础配置项              |
| `SelectComponentDictType`                               | 选择器字典类型          |
| `SelectType`                                            | 选择器类型              |
| `RadioComponentDictType`                                | 单选框字典类型          |
| `UploadComponent`                                       | 上传组件配置            |
| `SelectChangeConfig`                                    | 联动选择器配置          |
| [`PageTemplateExposed`](./types.md#pagetemplateexposed) | PageTemplate 暴露的方法 |

### useState Hook 类型

| 类型名                                                  | 说明            |
| ------------------------------------------------------- | --------------- |
| [`ConfigOptions`](./types.md#configoptions)             | 配置选项        |
| [`UseStateOptions`](./types.md#usestateoptions)         | useState 选项   |
| [`UseStateHandlers`](./types.md#usestatehandlers)       | useState 处理器 |
| `UseStateLogger`                                        | useState 日志器 |
| [`UseStateErrorContext`](./types.md#usestatehandlers)   | 错误上下文      |
| [`UseStateSuccessContext`](./types.md#usestatehandlers) | 成功上下文      |

### Table 组件类型

| 类型名                                          | 说明           |
| ----------------------------------------------- | -------------- |
| `TableColumn`                                   | 表格列配置     |
| [`OperateColumnBase`](./types.md#operatecolumn) | 操作列基础配置 |
| [`OperateColumn`](./types.md#operatecolumn)     | 操作列配置     |
| [`TableOptions`](./types.md#tableoptions)       | 表格选项       |
| `VxeGridType`                                   | VXE-Grid 类型  |
| [`pageDataType`](./types.md#pagedatatype)       | 页面数据类型   |

### 字典相关类型

| 类型名                                              | 说明                  |
| --------------------------------------------------- | --------------------- |
| `ElTagType`                                         | Element Plus Tag 类型 |
| [`DictDataOption`](./types.md#dictdataoption)       | 字典数据选项          |
| `DictLoadOptions`                                   | 字典加载选项          |
| [`DictLoadResult`](./types.md#dictloadresult)       | 字典加载结果          |
| `DictStoreState`                                    | 字典存储状态          |
| `DictStoreStats`                                    | 字典存储统计          |
| `DictConfig`                                        | 字典配置              |
| [`DictAdapterConfig`](./types.md#dictadapterconfig) | 字典适配器配置        |
| `DictApiMap`                                        | 字典 API 映射         |
| `DictTypeConstants`                                 | 字典类型常量          |

### Descriptions 组件类型

| 类型名                                                            | 说明         |
| ----------------------------------------------------------------- | ------------ |
| `DescriptionItemType`                                             | 描述项类型   |
| [`DescriptionItemConfig`](./types.md#descriptionitemconfig)       | 描述项配置   |
| [`DescriptionSectionConfig`](./types.md#descriptionsectionconfig) | 描述分组配置 |
| `FileItem`                                                        | 文件项       |

### API 相关类型

| 类型名                        | 说明            |
| ----------------------------- | --------------- |
| `ApiResponse`                 | API 响应类型    |
| `OssUploadResult`             | OSS 上传结果    |
| [`OssApi`](./types.md#ossapi) | OSS API 接口    |
| `ComponentLibraryApis`        | 组件库 API 集合 |

### Hook 相关类型

| 类型名                                                      | 说明                |
| ----------------------------------------------------------- | ------------------- |
| [`UseDialogOptions`](./types.md#usedialogoptions)           | useDialog 选项      |
| [`UseDialogReturn`](./types.md#usedialogreturn)             | useDialog 返回值    |
| [`ConfirmOptions`](./types.md#confirmoptions)               | 确认操作选项        |
| [`CheckResOptions`](./types.md#checkresoptions)             | checkRes 选项       |
| [`TableHeightState`](./types.md#tableheightstate)           | 表格高度状态        |
| [`UseTableHeightOptions`](./types.md#usetableheightoptions) | useTableHeight 选项 |

### 指令相关类型

| 类型名                                                              | 说明         |
| ------------------------------------------------------------------- | ------------ |
| [`PermissionGetter`](./types.md#permissiondirectiveconfig)          | 权限获取器   |
| [`RoleGetter`](./types.md#permissiondirectiveconfig)                | 角色获取器   |
| [`PermissionDirectiveConfig`](./types.md#permissiondirectiveconfig) | 权限指令配置 |

::: tip 内部类型
以下类型在 `src/types/index.ts` 中定义但未从包入口导出，仅供内部使用或通过 `types/index.d.ts` 访问：

- 基础类型：`SizeType`、`ButtonType`、`LabelPosition`、`Direction`、`Logger`
- 配置类型：`CalculateHeightFn`、`InternalConfig`
- 组件类型：`SelectComponentOptions`、`RadioComponentOptions`、`FormVisibilityContext`
- useState 类型：`ActionType`、`WrappedConfig`、`MaybeConfig`、`ParamsProvider`
- Table 类型：`OperateColumnDropdown`、`PaginationConfig`、`QueryParams`、`ApiConfig`
- Hook 类型：`ConfirmType`
- 标签类型：`TagType`、`TagItem`、`TagData`、`TagConfig`
  :::
