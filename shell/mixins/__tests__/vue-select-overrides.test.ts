import { mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import VueSelectOverrides from '@shell/mixins/vue-select-overrides';

describe('mixin: vue-select-overrides', () => {
  it('should mount a component with several root nodes', () => {
    const t = (key: string) => key;
    const store = { getters: { 'i18n/t': t, 'i18n/exists': () => true } };
    const MultiRoot = defineComponent({
      mixins:   [VueSelectOverrides],
      template: '<span>a</span><span>b</span>',
    });
    const consoleError = jest.spyOn(console, 'error').mockImplementation();

    expect(() => mount(MultiRoot, { global: { mocks: { $store: store } } })).not.toThrow();
    expect(consoleError).not.toHaveBeenCalled();
  });
});
