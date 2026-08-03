<script setup>
defineProps({
  label: { type: String, default: '' },
  title: { type: String, default: '' },
  tinted: { type: Boolean, default: false },
})
</script>

<template>
  <section class="dash-card" :class="{ tinted }">
    <div class="dash-card-head">
      <div class="dash-card-head-text">
        <p v-if="label" class="eyebrow">{{ label }}</p>
        <h2 v-if="title" class="dash-card-title">{{ title }}</h2>
      </div>
      <div v-if="$slots.actions" class="dash-card-actions">
        <slot name="actions" />
      </div>
    </div>

    <div class="dash-card-body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #999999;
}

.dash-card {
  margin-top: 32px;
  padding: 28px;
  border: 1px solid #ebebeb;
  border-radius: 4px;
  background: #ffffff;
}

.dash-card.tinted {
  background: #eef3fb;
  border-color: #eef3fb;
}

.dash-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(10, 10, 10, 0.06);
}

.dash-card-head-text > * + * {
  margin-top: 6px;
}

.dash-card-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.dash-card-actions {
  display: flex;
  align-items: center;
}

.dash-card-body {
  margin-top: 20px;
}
</style>
