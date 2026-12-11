<script setup lang="ts">
import { ref, computed } from 'vue';
import diagnosticsData from '../../../../data/diagnostics.json';

const selectedPlatform = ref('all');
const selectedKeyword = ref('');

const platforms = [
  { id: 'all', label: '全部平台 / 通用故障' },
  { id: 'windows', label: 'Windows' },
  { id: 'macos', label: 'macOS' },
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iOS / iPadOS' },
  { id: 'linux', label: 'Linux' },
  { id: 'openwrt', label: 'OpenWrt' }
];

const filteredRules = computed(() => {
  const q = selectedKeyword.value.trim().toLowerCase();
  return diagnosticsData.filter((d) => {
    const matchPlat = selectedPlatform.value === 'all' || d.platform === selectedPlatform.value || d.platform === 'all';
    const matchQ = !q || d.issue.toLowerCase().includes(q) || d.answerFirst.toLowerCase().includes(q);
    return matchPlat && matchQ;
  });
});
</script>

<template>
  <div class="jk-diag">
    <div class="jk-diag-bar">
      <div class="jk-diag-notice">
        <span class="jk-badge jk-badge-mint">本地规则排查器</span>
        <span>本工具仅基于知识库匹配排查顺序，不扫描设备、不修改系统设置、不收集私人订阅。</span>
      </div>
      <div class="jk-diag-controls">
        <select v-model="selectedPlatform" aria-label="选择故障平台">
          <option v-for="p in platforms" :key="p.id" :value="p.id">{{ p.label }}</option>
        </select>
        <input v-model="selectedKeyword" type="search" placeholder="输入症状如：节点超时、订阅失败、TUN..." aria-label="搜索故障症状" />
      </div>
    </div>

    <div class="jk-diag-list">
      <article v-for="rule in filteredRules" :key="rule.id" :id="rule.id" class="jk-diag-card">
        <div class="jk-diag-head">
          <h3>{{ rule.issue }}</h3>
          <span class="jk-badge jk-badge-violet">{{ rule.platform === 'all' ? '全平台通用' : rule.platform }}</span>
        </div>
        <p class="jk-diag-answer"><strong>直接结论：</strong>{{ rule.answerFirst }}</p>
        <div class="jk-diag-cols">
          <div>
            <strong>可能原因</strong>
            <ul>
              <li v-for="(c, i) in rule.causes" :key="i">{{ c }}</li>
            </ul>
          </div>
          <div>
            <strong>可逆检查顺序</strong>
            <ol>
              <li v-for="(s, i) in rule.steps" :key="i">{{ s }}</li>
            </ol>
          </div>
        </div>
        <div class="jk-diag-foot">
          <span>状态：所有步骤均为可逆核对建议</span>
          <a :href="rule.link">查看关联指南 →</a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.jk-diag-bar {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 20px;
}

.jk-diag-notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  color: var(--jk-text-muted);
  margin-bottom: 12px;
}

.jk-diag-controls {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

@media (min-width: 640px) {
  .jk-diag-controls {
    grid-template-columns: 220px 1fr;
  }
}

.jk-diag-controls select,
.jk-diag-controls input {
  padding: 10px 12px;
  border: 1px solid var(--jk-border);
  border-radius: 9px;
  font-size: 0.92rem;
}

.jk-diag-list {
  display: grid;
  gap: 16px;
}

.jk-diag-card {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 14px;
  padding: 20px;
}

.jk-diag-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.jk-diag-head h3 {
  margin: 0;
  font-size: 1.08rem;
}

.jk-diag-answer {
  background: var(--jk-bg);
  padding: 10px 14px;
  border-radius: 9px;
  font-size: 0.92rem;
  margin-bottom: 14px;
}

.jk-diag-cols {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  font-size: 0.9rem;
}

@media (min-width: 768px) {
  .jk-diag-cols {
    grid-template-columns: 1fr 1fr;
  }
}

.jk-diag-foot {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--jk-border);
  display: flex;
  justify-content: space-between;
  font-size: 0.84rem;
  color: var(--jk-text-muted);
}
</style>
