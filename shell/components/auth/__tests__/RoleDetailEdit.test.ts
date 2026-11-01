import { mount, shallowMount } from '@vue/test-utils';
import RoleDetailEdit from '@shell/components/auth/RoleDetailEdit.vue';
import { SUBTYPE_MAPPING } from '@shell/models/management.cattle.io.roletemplate';
import { MANAGEMENT } from '@shell/config/types';

describe('component: RoleDetailEdit', () => {
  it('does not have validation errors when the role has no displayName', () => {
    const role = {
      apiVersion:            'management.cattle.io/v3',
      kind:                  'GlobalRole',
      metadata:              { name: 'global-role-with-inherited' },
      inheritedClusterRoles: ['cluster-admin'],
      rules:                 [{
        verbs:     ['get', 'list'],
        resources: ['pods'],
        apiGroups: ['']
      }],
      subtype: SUBTYPE_MAPPING.GLOBAL.id
    };
    const wrapper = mount(RoleDetailEdit, {
      props: { value: role },

      global: {
        mocks: {
          $fetchState: { pending: false },
          $route:      { name: 'anything' },
          $store:      {
            dispatch: jest.fn(),
            getters:  {
              currentStore:           () => 'store',
              'i18n/t':               jest.fn(),
              'store/schemaFor':      jest.fn(),
              'store/customisation/': jest.fn()
            }
          }
        },

        stubs: {
          CruResource: { template: '<div><slot></slot></div>' },
          Tab:         { template: '<div><slot></slot></div>' },
        },
      },
    });

    expect((wrapper.vm as any).fvFormIsValid).toBe(true);
  });

  it.each([
    [['*']],
    [['create', 'delete', 'get', 'list', 'patch', 'update', 'watch']],
  ])('should display the verbs %p', (verbs: string[]) => {
    const wrapper = mount(RoleDetailEdit, {
      props: {
        value: {
          rules:    [{ verbs }],
          subtype:  'GLOBAL',
          metadata: { name: 'global-role-with-inherited' },
        },
      },

      global: {
        mocks: {
          $fetchState: { pending: false },
          $route:      { name: 'anything' },
          $store:      {
            dispatch: jest.fn(),
            getters:  {
              currentStore:           () => 'store',
              'i18n/t':               jest.fn(),
              'store/schemaFor':      jest.fn(),
              'store/customisation/': jest.fn()
            }
          }
        },

        stubs: {
          CruResource: { template: '<div><slot></slot></div>' },
          Tab:         { template: '<div><slot></slot></div>' },
        },
      },
    });

    expect(wrapper.vm.value.rules[0].verbs).toStrictEqual(verbs);
  });

  it.each([
    'pods/exec',
    'pods/log',
    'pods/status',
  ])('should offer the %p resource in the core API group', (resourceName: string) => {
    const wrapper = shallowMount(RoleDetailEdit, {
      props: {
        value: {
          type:     SUBTYPE_MAPPING.NAMESPACE.type,
          rules:    [{ verbs: ['get'] }],
          subtype:  SUBTYPE_MAPPING.NAMESPACE.id,
          metadata: { name: 'project-role' },
        },
      },

      global: {
        mocks: {
          $fetchState: { pending: false },
          $route:      { name: 'anything' },
          $store:      {
            dispatch: jest.fn(),
            getters:  {
              currentStore:           () => 'store',
              'i18n/t':               jest.fn(),
              'store/schemaFor':      jest.fn(),
              'store/customisation/': jest.fn()
            }
          }
        },
      },
    });
    const matchingValues = (wrapper.vm as any).resourceOptions
      .map((option: any) => option.value)
      .filter((value: any) => value?.resourceName === resourceName);

    expect(matchingValues).toStrictEqual([{ resourceName, apiGroupValue: '' }]);
  });

  describe('resourceOptions', () => {
    const createWrapper = () => mount(RoleDetailEdit, {
      props: {
        value: {
          type:     MANAGEMENT.GLOBAL_ROLE,
          rules:    [],
          subtype:  SUBTYPE_MAPPING.GLOBAL.id,
          metadata: { name: 'global-role' },
        },
      },

      global: {
        mocks: {
          $fetchState: { pending: false },
          $route:      { name: 'anything' },
          $store:      {
            dispatch: jest.fn(),
            getters:  {
              currentStore:           () => 'store',
              'i18n/t':               jest.fn(),
              'store/schemaFor':      jest.fn(),
              'store/customisation/': jest.fn()
            }
          }
        },

        stubs: {
          CruResource: { template: '<div><slot></slot></div>' },
          Tab:         { template: '<div><slot></slot></div>' },
        },
      },
    });

    const optionValues = (wrapper: any) => wrapper.vm.resourceOptions
      .filter((option: any) => option.kind !== 'group' && typeof option.value === 'object')
      .map((option: any) => option.value);

    it.each([
      ['', 'nodes'],
      ['', 'endpoints'],
      ['storage.k8s.io', 'csistoragecapacities'],
    ])('should offer resource with apiGroup %p and name %p', (apiGroupValue: string, resourceName: string) => {
      const wrapper = createWrapper();

      expect(optionValues(wrapper)).toContainEqual({ resourceName, apiGroupValue });
    });

    it.each([
      ['', 'node'],
      ['io.k8s.api.discovery', 'endpoints'],
      ['storage.k8s.io', 'csistoragecapacitys'],
    ])('should not offer invalid resource with apiGroup %p and name %p', (apiGroupValue: string, resourceName: string) => {
      const wrapper = createWrapper();

      expect(optionValues(wrapper)).not.toContainEqual({ resourceName, apiGroupValue });
    });
  });

  it('should show the add resource button label without HTML-escaping it', () => {
    const t = (key: string, args?: unknown, raw?: boolean) => (raw ? 'R&D' : 'R&amp;D');
    const wrapper = mount(RoleDetailEdit, {
      props: {
        value: {
          type:     MANAGEMENT.GLOBAL_ROLE,
          rules:    [],
          subtype:  SUBTYPE_MAPPING.GLOBAL.id,
          metadata: { name: 'global-role' },
        },
      },

      global: {
        mocks: {
          t,
          $fetchState: { pending: false },
          $route:      { name: 'anything' },
          $store:      {
            dispatch: jest.fn(),
            getters:  {
              currentStore:           () => 'store',
              'i18n/t':               jest.fn(),
              'store/schemaFor':      jest.fn(),
              'store/customisation/': jest.fn()
            }
          }
        },

        stubs: {
          CruResource:       { template: '<div><slot></slot></div>' },
          Tab:               { template: '<div><slot></slot></div>' },
          Tabbed:            { template: '<div><slot></slot></div>' },
          NameNsDescription: true,
        },
      },
    });

    expect(wrapper.find('[data-testid="array-list-button"]').text()).toStrictEqual('R&D');
  });

  it("should show the inherit-from tab's labels without HTML-escaping them", () => {
    const t = (key: string, args?: unknown, raw?: boolean) => (raw ? 'R&D' : 'R&amp;D');
    const wrapper = mount(RoleDetailEdit, {
      props: {
        value: {
          type:              MANAGEMENT.ROLE_TEMPLATE,
          rules:             [],
          roleTemplateNames: [],
          subtype:           SUBTYPE_MAPPING.CLUSTER.id,
          metadata:          { name: 'cluster-role' },
        },
      },

      global: {
        mocks: {
          t,
          $fetchState: { pending: false },
          $route:      { name: 'anything' },
          $store:      {
            dispatch: jest.fn(),
            getters:  {
              currentStore:           () => 'store',
              'i18n/t':               jest.fn(),
              'store/schemaFor':      jest.fn(),
              'store/customisation/': jest.fn()
            }
          }
        },

        stubs: {
          CruResource:       { template: '<div><slot></slot></div>' },
          Tab:               { props: ['name', 'label'], template: '<div :data-tab="name"><h3>{{ label }}</h3><slot></slot></div>' },
          Tabbed:            { template: '<div><slot></slot></div>' },
          NameNsDescription: true,
        },
      },
    });
    const tab = wrapper.find('[data-tab="inherit-from"]');

    expect(tab.find('h3').text()).toStrictEqual('R&D');
    expect(tab.find('[data-testid="array-list-button"]').text()).toStrictEqual('R&D');
  });

  it('should give the verb columns translated headers', () => {
    const headers = (RoleDetailEdit as any).computed.ruleHeaders.call({ verbKey: jest.fn() });

    expect(headers.slice(0, 7).map((header: any) => header.labelKey)).toStrictEqual([
      'tableHeaders.rbac.create',
      'tableHeaders.rbac.delete',
      'tableHeaders.rbac.get',
      'tableHeaders.rbac.list',
      'tableHeaders.rbac.patch',
      'tableHeaders.rbac.update',
      'tableHeaders.rbac.watch',
    ]);
  });
});
