#!/bin/bash

# 组件库依赖一键安装脚本
# 使用方法: bash scripts/install-deps.sh [npm|pnpm|yarn]

PACKAGE_MANAGER=${1:-npm}

echo "🚀 正在使用 $PACKAGE_MANAGER 安装 @devkitio/admin-kit 及所有依赖..."
echo ""

DEPS="@devkitio/admin-kit vue@^3.4.0 element-plus@^2.0.0 vxe-table@^4.0.0 @vueuse/core@^10.0.0 dayjs@^1.11.0 dompurify@^3.0.0 @element-plus/icons-vue@^2.0.0 @wangeditor/editor-for-vue@^5.0.0"

case $PACKAGE_MANAGER in
  npm)
    npm install $DEPS
    ;;
  pnpm)
    pnpm add $DEPS
    ;;
  yarn)
    yarn add $DEPS
    ;;
  *)
    echo "❌ 不支持的包管理器: $PACKAGE_MANAGER"
    echo "支持的包管理器: npm, pnpm, yarn"
    exit 1
    ;;
esac

if [ $? -eq 0 ]; then
  echo ""
  echo "✅ 所有依赖安装成功！"
  echo ""
  echo "📚 下一步:"
  echo "  1. 在 main.ts 中引入组件库"
  echo "  2. 查看文档: https://github.com/devkitio/admin-kit"
else
  echo ""
  echo "❌ 安装失败，请检查错误信息"
  exit 1
fi
