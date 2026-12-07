import { mount, config } from '@vue/test-utils';
import { createStore } from 'vuex';
import i18n from '@shell/plugins/i18n';
import ScalePoolDownDialog from '@shell/dialog/ScalePoolDownDialog.vue';

describe('component: ScalePoolDownDialog', () => {
  it('should show the protip with the translated key name, without HTML-escaping it', () => {
    const strings: Record<string, (args?: any) => string> = {
      'promptRemove.protip':  (args) => `Hold ${ args.alternateLabel } & click`,
      'generic.keys.control': () => 'Ctrl',
    };
    const store = createStore({
      getters: {
        'i18n/t':            () => (key: string, args?: any) => strings[key]?.(args),
        'type-map/labelFor': () => () => 'Machine',
        'prefs/get':         () => () => true,
      }
    });
    const { mocks, directives } = config.global;
    const mockT = mocks.t;
    const mockDirective = directives.t;

    // The global mock `t` would shadow the plugin's `t`, and the dialog calls the plugin's `t` in the app.
    // The plugin also registers a `t` directive, and Vue warns when the mock directive replaces it.
    delete mocks.t;
    delete directives.t;

    try {
      const wrapper = mount(ScalePoolDownDialog, {
        props:  { resources: [{ id: 'ns/m1', schema: {} }] },
        global: { plugins: [store, i18n], mocks: { $store: store } },
      });

      expect(wrapper.find('.text-info').text()).toStrictEqual('Hold Ctrl & click');
    } finally {
      mocks.t = mockT;
      directives.t = mockDirective;
    }
  });
});
