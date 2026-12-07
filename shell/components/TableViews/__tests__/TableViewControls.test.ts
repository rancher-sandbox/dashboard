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
        global:  { plugins: [createStore({ getters: { 'i18n/exists': () => () => true } })] },
        shallow: true,
      });

      expect((wrapper.vm as any).moveKeysHint).toStrictEqual(`tableViews.columns.moveKeys-${ JSON.stringify({ modifier }) }`);
    } finally {
      mockIsMac = false;
    }
  });

  it.each([
    [false, 'Alt'],
    [true, 'Option'],
  ])('should name the modifier key in English when the host lacks its translation (Mac: %s)', (isMac, modifier) => {
    mockIsMac = isMac;

    try {
      const wrapper = mount(TableViewControls, {
        props: {
          view: {
            query: '', columns: null, labelColumns: [], groupBy: null
          }
        },
        global:  { plugins: [createStore({ getters: { 'i18n/exists': () => () => false } })] },
        shallow: true,
      });

      expect((wrapper.vm as any).moveKeysHint).toStrictEqual(`tableViews.columns.moveKeys-${ JSON.stringify({ modifier }) }`);
    } finally {
      mockIsMac = false;
    }
  });

  it('should build the column move hint without HTML-escaping it', () => {
    jest.spyOn(jest.requireMock('@shell/composables/useI18n'), 'useI18n').mockImplementation(jest.requireActual('@shell/composables/useI18n').useI18n);

    const wrapper = mount(TableViewControls, {
      props: {
        view: {
          query: '', columns: null, labelColumns: [], groupBy: null
        }
      },
      global:  { plugins: [createStore({ getters: { 'i18n/t': () => () => 'R&D', 'i18n/exists': () => () => true } })] },
      shallow: true,
    });

    expect((wrapper.vm as any).moveKeysHint).toStrictEqual('R&D');
  });

  it('should describe a locked column without HTML-escaping it', () => {
    const wrapper = mount(TableViewControls, {
      props: {
        view: {
          query: '', columns: null, labelColumns: [], groupBy: null
        },
        fields:      [{ id: 'name', label: 'Name' }] as any,
        coreColumns: ['name'],
      },
      global: {
        plugins: [createStore({ getters: { 'i18n/exists': () => () => true } })],
        mocks:   { t: (key: string, args?: unknown, raw?: boolean) => (raw ? 'R&D' : 'R&amp;D') },
        stubs:   {
          RcDropdown:        { template: '<div><slot name="dropdownCollection" /></div>' },
          RcDropdownSubmenu: { template: '<div><slot name="submenu" /></div>' },
        },
      },
      shallow: true,
    });

    expect(wrapper.find('[data-testid="table-views-col-name"]').attributes('aria-description')).toStrictEqual('R&D');
  });
});
