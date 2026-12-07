import { shallowMount } from '@vue/test-utils';
import ByStateSection from '@shell/pages/c/_cluster/explorer/workload-dashboard/ByStateSection.vue';
import WorkloadCard from '@shell/pages/c/_cluster/explorer/workload-dashboard/WorkloadCard.vue';
import type { WorkloadDashboardStateCard } from '@shell/pages/c/_cluster/explorer/workload-dashboard/types';

jest.mock('vuex', () => ({ useStore: () => ({}) }));
jest.mock('@shell/assets/translations/en-us.yaml', () => jest.requireActual('@shell/plugins/__tests__/utils/en-us').enUs);
jest.mock('@shell/composables/useI18n', () => ({ useI18n: () => ({ t: jest.requireActual('@shell/plugins/__tests__/utils/i18n').t }) }));

describe('component: ByStateSection', () => {
  it('should label each state card with the translated name of its state', () => {
    const card = (color: WorkloadDashboardStateCard['color']): WorkloadDashboardStateCard => ({ color, rows: [] });
    const wrapper = shallowMount(ByStateSection, {
      props: {
        layout: {
          hero: card('error'), subHero: card('warning'), cards: [card('success'), card('disabled')]
        },
        resourceRoute: () => ({}),
      },
    });

    expect(wrapper.findAllComponents(WorkloadCard).map((c) => c.props('ariaLabel'))).toStrictEqual([
      'Workloads: Success',
      'Workloads: Disabled',
      'Workloads: Warning',
      'Workloads: Error',
    ]);
  });
});
