/* eslint-disable @typescript-eslint/no-var-requires */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const assert = require("node:assert/strict");

const transpileOptions = {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2019,
    moduleResolution: ts.ModuleResolutionKind.NodeJs,
    jsx: ts.JsxEmit.Preserve,
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
  },
};

require.extensions[".ts"] = function register(module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const { outputText } = ts.transpileModule(source, transpileOptions);
  module._compile(outputText, filename);
};

const resolveSrc = (rel) => path.resolve(__dirname, "../../src", rel);

const { createFieldAccessor, resolvePlaceholder } = require(resolveSrc("PageTemplate/utils/dynamicField.ts"));
const { providePageTemplateConfig, usePageTemplateConfig } = require(resolveSrc("PageTemplate/config.ts"));

const log = (msg) => process.stdout.write(`${msg}\n`);

function testFieldAccessor() {
  const target = { nested: { value: "foo" } };
  const accessor = createFieldAccessor(() => target);
  assert.equal(accessor.get("nested.value"), "foo");
  accessor.set("nested.value", "bar");
  assert.equal(target.nested.value, "bar");

  accessor.set("deep[0].name", "tester");
  assert.equal(accessor.get("deep[0].name"), "tester");
  log("✔ 动态字段访问器测试通过");
}

function testPlaceholderResolver() {
  assert.equal(resolvePlaceholder({ type: "select", label: "状态" }), "请选择状态");
  assert.equal(resolvePlaceholder({ type: "input", label: "姓名" }), "请输入姓名");
  assert.equal(resolvePlaceholder({ type: "upload", label: "附件" }), "请上传附件");
  assert.equal(resolvePlaceholder({ type: "input", label: "自定义", placeholder: "自定义" }), "自定义");
  log("✔ 占位符解析器测试通过");
}

function testConfigProvider() {
  providePageTemplateConfig({
    dependencies: {
      permissionChecker: () => true,
    },
    dict: {
      commonTypes: ["status"],
      preload: false,
    },
  });
  const config = usePageTemplateConfig();
  assert.equal(config.dependencies.permissionChecker?.(), true);
  assert.deepEqual(config.dict.commonTypes, ["status"]);
  log("✔ 全局配置注入测试通过");
}

try {
  testFieldAccessor();
  testPlaceholderResolver();
  testConfigProvider();
  log("全部基础测试通过");
} catch (error) {
  console.error("单元测试失败：", error);
  process.exit(1);
}
