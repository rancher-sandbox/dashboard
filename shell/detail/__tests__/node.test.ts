import { shallowMount } from '@vue/test-utils';
import node from '@shell/detail/node.vue';
import HardwareResourceGauge from '@shell/components/HardwareResourceGauge.vue';

describe('view: node detail', () => {
  const mockStore = {
    getters: {
      'cluster/schemaFor':         () => undefined,
      'cluster/paginationEnabled': () => false,
      'type-map/headersFor':       jest.fn(),
      'i18n/t':                    (key: string) => key,
      // The contract of the real getter: the translation when the key exists, else the fallback
      'i18n/withFallback':         (key: string, fallback: string) => (key.endsWith('.newField') ? fallback : `%${ key }%`),
      currentCluster:              { id: 'local' },
    },
    dispatch: jest.fn(),
  };

  const mocks = {
    $store:      mockStore,
    $fetchState: { pending: false },
  };

  const defaultNodeValue = {
    metadata: { name: 'test-node' },
    status:   {
      nodeInfo: {}, images: [], conditions: []
    },
    spec:               { taints: [] },
    pods:               [],
    usage:              { cpu: '2', memory: '4000' },
    cpuCapacity:        5,
    cpuAllocatable:     4,
    cpuReserved:        3,
    cpuUsage:           2,
    ramCapacity:        9000,
    ramAllocatable:     8000,
    ramReserved:        6000,
    ramUsage:           4000,
    podAllocatable:     110,
    podReserved:        5,
    hasPodRequests:     true,
    isPidPressureOk:    true,
    isDiskPressureOk:   true,
    isMemoryPressureOk: true,
    isKubeletOk:        true,
    internalIp:         '10.0.0.1',
  };

  function createWrapper(nodeOverrides = {}) {
    return shallowMount(node, {
      props:  { value: { ...defaultNodeValue, ...nodeOverrides } },
      global: { mocks },
    });
  }

  function findGauge(wrapper: ReturnType<typeof createWrapper>, resourceKey: string) {
    return wrapper.findAllComponents(HardwareResourceGauge).find((gauge) => gauge.props('name')?.includes(resourceKey))!;
  }

  it('should show the CPU, memory and pods, in that order', () => {
    const wrapper = createWrapper();

    expect(wrapper.findAllComponents(HardwareResourceGauge).map((gauge) => gauge.props('name'))).toStrictEqual([
      '%node.detail.glance.consumptionGauge.cpu%',
      '%node.detail.glance.consumptionGauge.memory%',
      '%node.detail.glance.consumptionGauge.pods%',
    ]);
  });

  it('should show the pods out of the allocatable, like the cluster dashboard, without reserved', () => {
    const gauge = findGauge(createWrapper(), 'consumptionGauge.pods');

    expect(gauge.props('used')).toStrictEqual({ total: 110, useful: 5 });
    expect(gauge.props('usedTitle')).toBeNull();
    expect(gauge.props('reserved')).toBeNull();
  });

  // The same as the cluster dashboard: reserved is out of the allocatable, used out of the capacity
  it('should show the reserved CPU out of the allocatable and the used CPU out of the capacity', () => {
    const gauge = findGauge(createWrapper(), 'consumptionGauge.cpu');

    expect([gauge.props('reserved')?.total, gauge.props('reserved')?.useful]).toStrictEqual([4, 3]);
    expect([gauge.props('used')?.total, gauge.props('used')?.useful]).toStrictEqual([5, 2]);
  });

  it('should show the reserved memory out of the allocatable and the used memory out of the capacity', () => {
    const gauge = findGauge(createWrapper(), 'consumptionGauge.memory');

    expect([gauge.props('reserved')?.total, gauge.props('reserved')?.useful]).toStrictEqual([8000, 6000]);
    expect([gauge.props('used')?.total, gauge.props('used')?.useful]).toStrictEqual([9000, 4000]);
  });

  it.each([
    'consumptionGauge.cpu',
    'consumptionGauge.memory',
  ])('should not show the used %s of a node without metrics, rather than a usage of 0, but still the reserved', (resourceKey) => {
    const gauge = findGauge(createWrapper({ usage: undefined }), resourceKey);

    expect(gauge.props('used')).toBeNull();
    expect(gauge.props('reserved')).not.toBeNull();
  });

  it('should not show the pods of a node without the pod-requests annotation', () => {
    const wrapper = createWrapper({ hasPodRequests: false });

    expect(wrapper.findAllComponents(HardwareResourceGauge).map((gauge) => gauge.props('name'))).toStrictEqual([
      '%node.detail.glance.consumptionGauge.cpu%',
      '%node.detail.glance.consumptionGauge.memory%',
    ]);
  });

  it.each([
    'consumptionGauge.cpu',
    'consumptionGauge.memory',
  ])('should not show the reserved %s of a node without the pod-requests annotation, but still the used', (resourceKey) => {
    const gauge = findGauge(createWrapper({ hasPodRequests: false }), resourceKey);

    expect(gauge.props('reserved')).toBeNull();
    expect(gauge.props('used')).not.toBeNull();
  });

  it.each([
    'consumptionGauge.cpu',
    'consumptionGauge.memory',
  ])('should explain used and reserved on the %s gauge', (resourceKey) => {
    const gauge = findGauge(createWrapper(), resourceKey);

    expect(gauge.props('usedTooltip')).toContain('hardwareResourceGauge.usedTooltip');
    expect(gauge.props('reservedTooltip')).toContain('hardwareResourceGauge.reservedTooltip');
  });

  describe('info', () => {
    function infoRows(nodeInfo: object) {
      return (createWrapper({ status: { ...defaultNodeValue.status, nodeInfo } }).vm as any).infoTableRows;
    }

    it('should show a field without an en-us label under its field name', () => {
      expect(infoRows({ kubeletVersion: 'v1.37.2', newField: 'value' })).toStrictEqual([
        { key: '%node.detail.tab.info.key.kubeletVersion%', value: 'v1.37.2' },
        { key: 'newField', value: 'value' },
      ]);
    });

    it.each([
      [true, '%generic.yes%'],
      [false, '%generic.no%'],
    ])('should show boolean %s as %s', (value, expected) => {
      expect(infoRows({ runningInUserNamespace: value })).toStrictEqual([
        { key: '%node.detail.tab.info.key.runningInUserNamespace%', value: expected },
      ]);
    });

    it('should show the label for a boolean without HTML-escaping it', () => {
      const t = (key: string, args?: unknown, raw?: boolean) => (raw ? 'R&D' : 'R&amp;D');
      const wrapper = shallowMount(node, {
        props:  { value: { ...defaultNodeValue, status: { ...defaultNodeValue.status, nodeInfo: { runningInUserNamespace: true } } } },
        global: { mocks: { ...mocks, t } },
      });

      expect((wrapper.vm as any).infoTableRows[0].value).toStrictEqual('R&D');
    });
  });

  // The same as the cluster dashboard, so one node reads the same on both
  describe('memory', () => {
    it('should show used and reserved in the unit of their total', () => {
      const gauge = findGauge(createWrapper({
        ramCapacity: 62 * 1024 ** 3, ramUsage: 900 * 1024 ** 2, ramAllocatable: 800 * 1024 ** 2, ramReserved: 500 * 1024 ** 2
      }), 'consumptionGauge.memory');

      expect([gauge.props('used')?.formattedUseful, gauge.props('used')?.formattedTotal]).toStrictEqual(['0.88', '62 GiB']);
      expect([gauge.props('reserved')?.formattedUseful, gauge.props('reserved')?.formattedTotal]).toStrictEqual(['500', '800 MiB']);
    });
  });
});
