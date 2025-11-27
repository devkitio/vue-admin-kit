<template>
  <div id="app">
    <h1>@devkitio/admin-kit 示例</h1>

    <el-tabs v-model="activeTab">
      <el-tab-pane label="PageTemplate 示例" name="pageTemplate">
        <PageTemplateDemo />
      </el-tab-pane>

      <el-tab-pane label="Table 示例" name="table">
        <TableDemo />
      </el-tab-pane>

      <el-tab-pane label="组合使用" name="combined">
        <CombinedDemo />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import PageTemplateDemo from "./components/PageTemplateDemo.vue";
import TableDemo from "./components/TableDemo.vue";
import CombinedDemo from "./components/CombinedDemo.vue";

const activeTab = ref("pageTemplate");
</script>

<style scoped>
#app {
  padding: 20px;
}

h1 {
  margin-bottom: 20px;
}
</style>
