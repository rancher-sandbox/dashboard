import { mount } from '@vue/test-utils';
import Annotations from '@shell/components/Resource/Detail/Metadata/Annotations/index.vue';
import { createStore } from 'vuex';
jest.mock('@shell/utils/clipboard', () => ({ copyTextToClipboard: jest.fn() }));

describe('component: Metadata/Annotations', () => {
  it('should render KeyValue with the appropriate props', async() => {
    const annotations = [{ key: 'key', value: 'value' }];
    const wrapper = mount(Annotations, {
      props:  { annotations },
      global: { provide: { store: createStore({ getters: { 'i18n/exists': () => () => true } }) }, stubs: { KeyValue: true } }
    });

    const keyValue = wrapper.getComponent<any>('key-value-stub');

    expect(keyValue.props('propertyName')).toStrictEqual('component.resource.detail.metadata.annotations.title');
    expect(keyValue.props('propertyNameInSentence')).toStrictEqual('component.resource.detail.metadata.annotations.inSentence');
    expect(keyValue.props('rows')).toStrictEqual(annotations);
  });

  it('should not pass an in-sentence name when the host lacks its translation', () => {
    const wrapper = mount(Annotations, {
      props:  { annotations: [] },
      global: { provide: { store: createStore({ getters: { 'i18n/exists': () => () => false } }) }, stubs: { KeyValue: true } }
    });

    expect(wrapper.getComponent<any>('key-value-stub').props('propertyNameInSentence')).toBeUndefined();
  });
});
