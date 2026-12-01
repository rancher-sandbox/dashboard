import { actions, getters, mutations } from '../index';
import { MANAGEMENT } from '@shell/config/types';
import { ClusterNotFoundError } from '@shell/utils/error';
import paginationUtils from '@shell/utils/pagination-utils';
import { getVendor, setVendor } from '@shell/config/private-label';

describe('mutations', () => {
  describe('updateNamespaces', () => {
    it.each([
      ['drops a filter left over from the removed "Only Namespaced Resources" option', ['namespaced://true'], []],
      ['drops a filter left over from the removed "Only Cluster Resources" option', ['namespaced://false'], []],
      ['keeps namespace and project filters alongside a leftover one', ['ns://a', 'namespaced://true', 'project://p'], ['ns://a', 'project://p']],
      ['keeps the filters it is given', ['all://user'], ['all://user']],
      ['keeps an empty selection, which means all namespaces', [], []],
    ])('%s', (_label, filters, expectation) => {
      const state = { namespaceFilters: [], allNamespaces: [] } as any;

      mutations.updateNamespaces(state, {
        filters, all: [], getters: { currentProduct: undefined }
      });

      expect(state.namespaceFilters).toStrictEqual(expectation);
    });

    it('leaves a leftover filter meaning all namespaces, as it did before the options were removed', () => {
      const state = { namespaceFilters: [], allNamespaces: [] } as any;

      mutations.updateNamespaces(state, {
        filters: ['namespaced://true'], all: [], getters: { currentProduct: undefined }
      });

      expect(getters.isAllNamespaces(state, { currentProduct: { showNamespaceFilter: true } })).toStrictEqual(true);
    });
  });
});

describe('getters', () => {
  describe('namespaces', () => {
    it('should return empty dictionary', () => {
      const expectation = {};
      const state = {};
      const stateGetters = { currentProduct: () => ({}) };

      const result = getters.namespaces(state, stateGetters)();

      expect(result).toStrictEqual(expectation);
    });

    it('should return all the namespaces for related category', () => {
      const clusterId = 'my-cluster';
      const namespaceId = 'my-namespace';
      const expectation = { [namespaceId]: true };
      const state = {
        allNamespaces:    [{ id: namespaceId }],
        prefs:            { data: { 'all-namespaces': false } },
        namespaceFilters: []
      };
      const stateGetters = {
        isAllNamespaces: true,
        currentProduct:  { inStore: 'whatever' },
        'whatever/all':  {},
        currentCluster:  { id: clusterId },
      };

      const result = getters.namespaces(state, stateGetters)();

      expect(result).toStrictEqual(expectation);
    });

    it('should return Rancher system namespaces', () => {
      const clusterId = 'my-cluster';
      const namespaceId = 'my-rancher-system-namespace';
      const expectation = { [namespaceId]: true };
      const state = {
        allNamespaces: [{
          id:        namespaceId,
          isObscure: true
        }],
        prefs:            { data: { 'all-namespaces': true } },
        namespaceFilters: []
      };
      const stateGetters = {
        isAllNamespaces: true,
        currentProduct:  { inStore: 'whatever' },
        'whatever/all':  {},
        currentCluster:  { id: clusterId },
      };

      const result = getters.namespaces(state, stateGetters)();

      expect(result).toStrictEqual(expectation);
    });

    it('should filter Rancher system namespaces', () => {
      const clusterId = 'my-cluster';
      const namespaceId = 'my-rancher-system-namespace';
      const expectation = { };
      const state = {
        allNamespaces: [{
          id:        namespaceId,
          isObscure: true
        }],
        prefs:            { data: { 'all-namespaces': false } },
        namespaceFilters: []
      };
      const stateGetters = {
        isAllNamespaces: true,
        currentProduct:  { inStore: 'whatever' },
        'whatever/all':  {},
        currentCluster:  { id: clusterId },
      };

      const result = getters.namespaces(state, stateGetters)();

      expect(result).toStrictEqual(expectation);
    });

    it('should filter namespaces by project', () => {
      const clusterId = 'my-cluster';
      const namespaceId = 'my-product-namespace';
      const projectId = 'my-project';
      const expectation = { [namespaceId]: true };
      const state = {
        allNamespaces:    [{ id: namespaceId }],
        prefs:            { data: { 'all-namespaces': false } },
        namespaceFilters: [`project://${ projectId }`]
      };
      const stateGetters = {
        isAllNamespaces:   false,
        currentProduct:    { inStore: 'whatever' },
        'whatever/all':    {},
        'management/byId': () => ({
          id:         projectId,
          namespaces: [{ id: namespaceId }]
        }),
        currentCluster: { id: clusterId },
      };

      const result = getters.namespaces(state, stateGetters)();

      expect(result).toStrictEqual(expectation);
    });
  });
});

describe('actions', () => {
  describe('loadCluster', () => {
    it.each([
      [false, 0],
      [true, 1],
    ])('waits for the feature flags according to whether they can be listed (%s)', async(canList, waits) => {
      jest.spyOn(console, 'log').mockImplementation();
      jest.spyOn(console, 'warn').mockImplementation();
      jest.spyOn(paginationUtils, 'isEnabled').mockReturnValue(false);
      const dispatch = jest.fn();
      const stateGetters = { 'management/canList': (type: string) => type === MANAGEMENT.FEATURE && canList };

      // dispatch is a stub, so the cluster lookup fails and the action ends right after the waits.
      await expect(actions.loadCluster({
        state: {}, commit: jest.fn(), dispatch, getters: stateGetters, rootGetters: {}
      }, { id: 'local' } as any)).rejects.toThrow(ClusterNotFoundError);

      const featureWaits = dispatch.mock.calls.filter(([action, opt]) => action === 'management/waitForHaveAll' && opt.type === MANAGEMENT.FEATURE);

      expect(featureWaits).toHaveLength(waits);
    });
  });

  describe('loadManagement', () => {
    const rancherEnv = process.env.rancherEnv;

    afterEach(() => {
      if (rancherEnv === undefined) {
        delete process.env.rancherEnv;
      } else {
        process.env.rancherEnv = rancherEnv;
      }
      // private-label.js's initial vendor, which it doesn't export
      setVendor('Rancher Community');
    });

    it.each([
      ['desktop', 'Rancher Desktop'],
      ['web', 'Rancher Community'],
    ])('with rancherEnv %s, should have the vendor %s after loading a ui-pl setting of "rancher"', async(env, vendor) => {
      jest.spyOn(console, 'log').mockImplementation();
      jest.spyOn(paginationUtils, 'isEnabled').mockReturnValue(false);
      process.env.rancherEnv = env;
      setVendor('Rancher Desktop');
      const settings = [{ id: 'ui-pl', value: 'rancher' }];
      const dispatch = jest.fn((action, opt) => (action === 'management/findAll' && opt.type === MANAGEMENT.SETTING ? settings : undefined));
      const stateGetters = {
        'management/canList':   (type: string) => type === MANAGEMENT.SETTING,
        'management/schemaFor': () => undefined,
        'management/byId':      () => undefined,
      };

      await actions.loadManagement({
        state: {}, commit: jest.fn(), dispatch, getters: stateGetters, rootGetters: {}
      } as any);

      expect(getVendor()).toStrictEqual(vendor);
    });
  });

  describe('restoreWorkspace', () => {
    const workspaces = [{ id: 'fleet-default' }, { id: 'fleet-local' }, { id: 'my-workspace' }];

    const context = (allWorkspaces: { id: string }[] = workspaces) => {
      const state = { allWorkspaces, workspace: '' };
      const storeGetters = { currentProduct: { showWorkspaceSwitcher: true } };

      return {
        state,
        getters: storeGetters,
        commit:  (name: string, payload: { value: string, all: { id: string }[], getters: unknown }) => {
          expect(name).toBe('updateWorkspace');

          return mutations.updateWorkspace(state, payload);
        },
      };
    };

    it('should keep a workspace that exists', () => {
      const ctx = context();

      actions.restoreWorkspace(ctx, { value: 'my-workspace', all: undefined });

      expect(ctx.state.workspace).toBe('my-workspace');
    });

    it('should replace a workspace that no longer exists with the default one', () => {
      const ctx = context();

      actions.restoreWorkspace(ctx, { value: 'removed-workspace', all: undefined });

      expect(ctx.state.workspace).toBe('fleet-default');
    });

    it('should fall back to the first workspace when there is no default one', () => {
      const ctx = context([{ id: 'my-workspace' }]);

      actions.restoreWorkspace(ctx, { value: 'removed-workspace', all: undefined });

      expect(ctx.state.workspace).toBe('my-workspace');
    });

    it('should keep the value when no workspaces are known', () => {
      const ctx = context([]);

      actions.restoreWorkspace(ctx, { value: 'my-workspace', all: undefined });

      expect(ctx.state.workspace).toBe('my-workspace');
    });

    it('should not correct the value when the caller sets it directly', () => {
      const ctx = context();

      actions.setWorkspace(ctx, { value: 'removed-workspace' });

      expect(ctx.state.workspace).toBe('removed-workspace');
      expect(ctx.state.allWorkspaces).toStrictEqual(workspaces);
    });

    it('should validate against a list given to it', () => {
      const ctx = context([]);

      actions.restoreWorkspace(ctx, { value: 'removed-workspace', all: workspaces });

      expect(ctx.state.allWorkspaces).toStrictEqual(workspaces);
      expect(ctx.state.workspace).toBe('fleet-default');
    });
  });
});
