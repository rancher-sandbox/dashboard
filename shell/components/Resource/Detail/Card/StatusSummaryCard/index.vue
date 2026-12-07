<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useI18n } from '@shell/composables/useI18n';
import RcCounterBadge from '@components/Pill/RcCounterBadge';
import Card from '@shell/components/Resource/Detail/Card/index.vue';
import VerticalGap from '@shell/components/Resource/Detail/Card/VerticalGap.vue';
import StatusBar from '@shell/components/Resource/Detail/StatusBar.vue';
import SubtleLink from '@shell/components/SubtleLink.vue';
import { stateColorCssVar } from '@shell/utils/style';
import type { StatusSummaryCardProps } from './types';

/**
 * A stacked status bar above one row per state (indicator, label, count). Each row can deep-link to
 * the resource list filtered to its state, and when `to` is set a plain click anywhere else on the
 * card opens the unfiltered list.
 *
 * When there are no rows the `empty` slot is rendered, so consumers that list empty groups can add
 * their own message. Consumers that hide empty groups pass no slot.
 */
const props = defineProps<StatusSummaryCardProps>();

defineSlots<{ empty?:() => unknown }>();

const router = useRouter();
const store = useStore();
const { t } = useI18n(store);

// An extension bundles this component but uses the host Rancher's translations, which can lack these keys
function hasTranslation(key: string): boolean {
  const exists = store.getters['i18n/exists'];

  return typeof exists === 'function' && exists(key);
}

const cardAriaLabel = computed(() => (hasTranslation('component.resource.detail.card.statusSummaryCard.ariaLabel.card') ? t('component.resource.detail.card.statusSummaryCard.ariaLabel.card', { title: props.title, total: props.total }, true) : `${ props.title }: ${ props.total } total`));

function rowAriaLabel(row: StatusSummaryCardProps['rows'][number]): string {
  return hasTranslation('component.resource.detail.card.statusSummaryCard.ariaLabel.row') ? t('component.resource.detail.card.statusSummaryCard.ariaLabel.row', { count: row.count, label: row.label }, true) : `${ row.count } ${ row.label }`;
}

// Let text selection and inner links work, but treat a plain click anywhere on the card as "open
// the list".
function handleClick(e: MouseEvent | KeyboardEvent): void {
  if (!props.to) {
    return;
  }

  const target = e.target as HTMLElement;

  if (target.closest('a, button') || window.getSelection()?.toString()) {
    return;
  }

  router.push(props.to);
}
</script>

<template>
  <Card
    class="status-summary-card"
    :class="{ clickable: !!to }"
    :title="title"
    data-testid="status-summary-card"
    role="group"
    :tabindex="to ? 0 : undefined"
    :aria-label="cardAriaLabel"
    @click="handleClick"
    @keyup.enter="handleClick"
  >
    <template v-if="segments.length">
      <StatusBar
        :segments="segments"
        class="align-center"
        aria-hidden="true"
      />
      <VerticalGap />
    </template>
    <ul
      v-if="rows.length"
      class="rows"
    >
      <li
        v-for="row in rows"
        :key="row.key"
        class="status-row"
      >
        <span
          class="indicator"
          :style="{ backgroundColor: stateColorCssVar(row.color) }"
          aria-hidden="true"
        />
        <span class="label">
          <SubtleLink
            v-if="row.to"
            :to="row.to"
          >
            {{ row.label }}
          </SubtleLink>
          <template v-else>{{ row.label }}</template>
        </span>
        <RcCounterBadge
          :count="row.count"
          type="inactive"
          :aria-label="rowAriaLabel(row)"
        />
      </li>
    </ul>
    <div
      v-else-if="$slots.empty"
      class="empty"
    >
      <slot name="empty" />
    </div>
  </Card>
</template>

<style lang="scss" scoped>
.status-summary-card {
  &.clickable {
    cursor: pointer;

    &:hover {
      border-color: var(--primary);
    }
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }

  .align-center {
    align-items: center;
    display: flex;
  }

  .rows {
    display: flex;
    flex-direction: column;
    list-style: none;
    margin: 0;
    padding: 0;
    gap: 4px;
  }

  .status-row, .empty {
    line-height: 24px;
  }

  .status-row {
    display: flex;
    align-items: center;

    .indicator {
      height: 4px;
      border-radius: 4px;
      width: 20px;
      margin-right: 10px;
    }

    .label {
      flex-grow: 1;
    }
  }
}
</style>
