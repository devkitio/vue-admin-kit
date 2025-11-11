#!/usr/bin/env node
/**
 * 根据 PageTemplate 类型定义生成 Markdown 文档
 */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const rootDir = path.resolve(__dirname, "..");
const sourceFilePath = path.resolve(rootDir, "src/PageTemplate/types/index.ts");
const outputPath = path.resolve(rootDir, "docs/PageTemplate-types.md");

const program = ts.createProgram([sourceFilePath], {
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
});
const checker = program.getTypeChecker();
const source = program.getSourceFile(sourceFilePath);

if (!source) {
  console.error("无法读取类型文件:", sourceFilePath);
  process.exit(1);
}

const sections = [];

const extractDoc = (node) => {
  const docs = ts.getJSDocCommentsAndTags(node);
  if (!docs?.length) return "";
  return docs
    .map((doc) => {
      if (ts.isJSDoc(doc) && doc.comment) {
        return doc.comment.toString();
      }
      if ("comment" in doc && doc.comment) {
        return doc.comment.toString();
      }
      return "";
    })
    .filter(Boolean)
    .join("\n");
};

const visit = (node) => {
  if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
    const name = node.name.getText(source);
    const doc = extractDoc(node) || "（暂无注释）";
    const typeText = node.getText(source);
    sections.push({ name, doc, typeText });
  }
  ts.forEachChild(node, visit);
};

visit(source);

const lines = [
  "# PageTemplate 类型参考",
  "",
  `> 自动生成于 ${new Date().toISOString()}`,
  "",
];

sections.forEach((section) => {
  lines.push(`## ${section.name}`);
  lines.push("");
  lines.push(section.doc);
  lines.push("");
  lines.push("```ts");
  lines.push(section.typeText);
  lines.push("```");
  lines.push("");
});

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, lines.join("\n"), "utf8");
console.log(`已生成类型文档：${outputPath}`);
