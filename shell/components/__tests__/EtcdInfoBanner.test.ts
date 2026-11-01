import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import EtcdInfoBanner from '../EtcdInfoBanner.vue';
import { CATALOG } from '@shell/config/types';

describe('component: EtcdInfoBanner', () => {
  it('should perform fetch correctly', async() => {
    const mockCanList = jest.fn((resource: string) => true);
    const mockDispatch = jest.fn((resource: string, param: any) => ({ data: { result: [] } }));

    const wrapper = mount(
      EtcdInfoBanner,
      {
        global: {
          mocks: {
            $store: {
              getters: {
                'i18n/t':          () => 'Test',
                currentProduct:    { inStore: 'cluster' },
                'cluster/canList': mockCanList,
                currentCluster:    { id: 'local' },
              },
              dispatch: mockDispatch,
            },
            $fetchState: { pending: false }
          },
        }
      });

    await (EtcdInfoBanner as any).fetch.call(wrapper.vm);

    // canList should have been called once
    expect(mockCanList.mock.calls).toHaveLength(1);
    expect(mockCanList.mock.calls[0][0]).toBe(CATALOG.APP);

    // check that the if in the find method worked correctly
    expect(mockDispatch.mock.calls).toHaveLength(4);
    expect(mockDispatch.mock.calls[0][0]).toBe('cluster/find');
  });

  it('should show the "Has Leader" value in a language selected after the fetch', async() => {
    const language = ref('en');
    const wrapper = mount(EtcdInfoBanner, {
      global: {
        mocks: {
          t:      (key: string) => `${ language.value }:${ key }`,
          $store: {
            getters: {
              currentProduct:    { inStore: 'cluster' },
              'cluster/canList': () => true,
              currentCluster:    { id: 'local' },
            },
            dispatch: () => ({ data: { result: [] } }),
          },
          $fetchState: { pending: false }
        },
      }
    });

    await (EtcdInfoBanner as any).fetch.call(wrapper.vm);
    language.value = 'de';
    await nextTick();

    expect(wrapper.find('.datum').text()).toStrictEqual('de:etcdInfoBanner.hasLeader de:generic.no,');
  });

  it.each([
    ['without', []],
    ['with', [{ values: [[0, '1']] }]],
  ])('should show the label and value without HTML-escaping them, %s a leader', async(_, result) => {
    const t = (key: string, args?: unknown, raw?: boolean) => (raw ? 'R&D' : 'R&amp;D');
    const wrapper = mount(EtcdInfoBanner, {
      global: {
        mocks: {
          t,
          $store: {
            getters: {
              currentProduct:    { inStore: 'cluster' },
              'cluster/canList': () => true,
              currentCluster:    { id: 'local' },
            },
            dispatch: () => ({ data: { result } }),
          },
          $fetchState: { pending: false }
        },
      }
    });

    await (EtcdInfoBanner as any).fetch.call(wrapper.vm);
    await nextTick();

    expect(wrapper.find('.datum').text()).toStrictEqual('R&D R&D,');
  });
});
