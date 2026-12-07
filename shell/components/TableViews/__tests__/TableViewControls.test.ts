import { mount } from '@vue/test-utils';
import { createStore } from 'vuex';

import TableViewControls from '@shell/components/TableViews/TableViewControls.vue';

let mockIsMac = false;

jest.mock('@shell/utils/platform', () => ({
  ...jest.requireActual('@shell/utils/platform'),
  get isMac() {
    return mockIsMac;
  },
}));

describe('component: TableViewControls', () => {
  it.each([
    [false, 'generic.keys.alt'],
    [true, 'generic.keys.option'],
  ])('should translate the key name in the column move hint (Mac: %s)', (isMac, modifier) => {
    mockIsMac = isMac;

    try {
      const wrapper = mount(TableViewControls, {
        props: {
          view: {
            query: '', columns: null, labelColumns: [], groupBy: null
          }
        },
        global:  { plugins: [createStore({})] },
        shallow: true,
      });

      expect((wrapper.vm as any).moveKeysHint).toStrictEqual(`tableViews.columns.moveKeys-${ JSON.stringify({ modifier }) }`);
    } finally {
      mockIsMac = false;
    }
  });
});
