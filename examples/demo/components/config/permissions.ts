import { definePermissions } from "@/components/PageTemplate/hooks/useState";

export default definePermissions({
  all: ["*:*:*"],
  add: ["system:customer:add"],
  edit: ["system:customer:edit"],
  delete: ["system:customer:remove"],
  detail: ["system:customer:detail"],
});
