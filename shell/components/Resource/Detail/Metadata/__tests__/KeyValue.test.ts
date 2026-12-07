import { mount, RouterLinkStub } from '@vue/test-utils';
import KeyValue from '@shell/components/Resource/Detail/Metadata/KeyValue.vue';
import { createStore } from 'vuex';
jest.mock('@shell/utils/clipboard', () => ({ copyTextToClipboard: jest.fn() }));

describe('component: Metadata/IdentifyingInformation', () => {
  const propertyName = 'PROPERTY_NAME';
  const store = createStore({ getters: { 'i18n/exists': () => () => true } });
  const cleanTooltip = jest.fn();
  const directives = { 'clean-tooltip': cleanTooltip };
  const rows = [{ key: 'KEY', value: 'VALUE' }];

  afterEach(() => {
    cleanTooltip.mockClear();
  });

  it('should render container with identifying information', async() => {
    const wrapper = mount(KeyValue, {
      props: {
        propertyName, rows, type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store },
        directives
      }
    });

    expect(wrapper.find('.key-value').exists()).toBeTruthy();
  });

  it('should render property name and count', async() => {
    const wrapper = mount(KeyValue, {
      props: {
        propertyName, rows, type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store },
        directives
      }
    });

    expect(wrapper.find('.heading .title').element.innerHTML.trim()).toStrictEqual(propertyName);
    expect(wrapper.find('.heading .count').element.innerHTML.trim()).toStrictEqual(rows.length.toString());
  });

  it('should render no rows messaging', async() => {
    const wrapper = mount(KeyValue, {
      props: {
        propertyName, rows: [], type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store },
        directives
      }
    });

    expect(wrapper.find('.empty .no-rows').element.innerHTML.trim()).toStrictEqual(`component.resource.detail.metadata.keyValue.noRows-{"propertyName":"${ propertyName.toLowerCase() }"}`);
    expect(wrapper.find('.empty .show-configuration a').text()).toStrictEqual('component.resource.detail.metadata.keyValue.showConfiguration');
  });

  it('should render show all button if rows length exceeds max', async() => {
    const wrapper = mount(KeyValue, {
      props: {
        propertyName, rows: [...rows, ...rows], maxRows: 1, type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store },
        directives
      }
    });

    expect(wrapper.find('.show-all').exists()).toBeTruthy();
  });

  it.each([
    ['propertyNameInSentence when given', 'in sentence', 'in sentence'],
    ['propertyName lowercased otherwise', undefined, 'property_name'],
  ])('should name the property in the show all button and no rows messaging with %s', (_desc, propertyNameInSentence, expected) => {
    const mountWith = (rowsProp: typeof rows) => mount(KeyValue, {
      props: {
        propertyName, propertyNameInSentence, rows: rowsProp, maxRows: 1, type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store },
        directives
      }
    });
    const args = JSON.stringify({ propertyName: expected });

    expect(mountWith([...rows, ...rows]).find('.show-all').text()).toStrictEqual(`component.resource.detail.metadata.keyValue.showAll-${ args }`);
    expect(mountWith([]).find('.empty .no-rows').text()).toStrictEqual(`component.resource.detail.metadata.keyValue.noRows-${ args }`);
  });

  it('should label the show all button in English when the host lacks its translation', () => {
    const wrapper = mount(KeyValue, {
      props: {
        propertyName, rows: [...rows, ...rows], maxRows: 1, type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store: createStore({ getters: { 'i18n/exists': () => () => false } }) },
        directives
      }
    });

    expect(wrapper.find('.show-all').text()).toStrictEqual('Show all property_name');
  });

  it('should pass type down to KeyValueRow', async() => {
    const wrapper = mount(KeyValue, {
      props: {
        propertyName, rows, type: 'active'
      },
      global: {
        stubs: {
          'router-link': RouterLinkStub, 'clean-tooltip': true, KeyValueRow: true
        },
        provide: { store },
        directives
      }
    });

    const keyValueRowComponent: any = wrapper.findComponent('key-value-row-stub');

    expect(keyValueRowComponent.props('type')).toStrictEqual('active');
  });
});
