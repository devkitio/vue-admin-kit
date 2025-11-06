#!/bin/bash
# 批量替换导入路径的脚本

echo "开始调整导入路径..."

# 进入 src 目录
cd "$(dirname "$0")/../src"

# 1. 替换 PageTemplate 和 Table 组件的相互引用
echo "1. 调整组件相互引用路径..."
find . -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e "s|from '@/components/PageTemplate|from '@/PageTemplate|g" \
  -e "s|from '@/components/Table|from '@/Table|g" \
  {} +

# 2. 替换 shared 资源的引用
echo "2. 调整 shared 资源路径..."
find . -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e "s|from '@/types/dict'|from '@/shared/types/dict'|g" \
  -e "s|from '@/utils/dict'|from '@/shared/utils/dict'|g" \
  -e "s|from '@/utils/permission'|from '@/shared/utils/permission'|g" \
  -e "s|from '@/utils/fileSelection'|from '@/shared/utils/fileSelection'|g" \
  -e "s|from '@/hooks/usePage'|from '@/shared/hooks/usePage'|g" \
  {} +

# 3. 替换 store 引用为简化的 hooks
echo "3. 调整 store 引用路径..."
find . -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e "s|from '@/store/modules/app'|from '@/shared/hooks/useAppConfig'|g" \
  -e "s|from '@/store/modules/user'|from '@/shared/hooks/useUserConfig'|g" \
  -e "s|from '@/store/modules/dict'|from '@/shared/utils/dict'|g" \
  -e "s|from '@/store/modules/screen'|from '@/shared/hooks/useScreenSizeConfig'|g" \
  {} +

# 4. 替换 DictTag 组件引用
echo "4. 调整 DictTag 组件路径..."
find . -type f \( -name "*.vue" -o -name "*.ts" \) -exec sed -i '' \
  -e "s|from '@/components/DictTag|from '@/shared/components/DictTag|g" \
  {} +

echo "路径调整完成！"
echo "请检查以下可能需要手动调整的文件："
echo "- 任何使用了其他原项目依赖的文件"
echo "- 可能存在的 import type 语句"
