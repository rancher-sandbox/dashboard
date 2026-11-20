import { attemptFirstLogin } from '@shell/config/router/navigation-guards/attempt-first-login';

jest.mock('@shell/utils/router', () => ({ routeRequiresAuthentication: () => true }));

const tryInitialSetupMock = jest.fn();

jest.mock('@shell/utils/auth', () => ({ tryInitialSetup: (...args: any[]) => tryInitialSetupMock(...args) }));

function makeStore() {
  return {
    dispatch: jest.fn(),
    getters:  { 'management/byId': (type: string, id: string) => (id === 'first-login' ? { value: 'true' } : undefined) },
  };
}

const to = { name: 'c-cluster-explorer', query: {} };

describe('navigation-guards/attempt-first-login', () => {
  const rancherEnv = process.env.rancherEnv;

  beforeEach(() => {
    tryInitialSetupMock.mockReset().mockResolvedValue(false);
  });

  afterEach(() => {
    if (rancherEnv === undefined) {
      delete process.env.rancherEnv;
    } else {
      process.env.rancherEnv = rancherEnv;
    }
  });

  it('redirects a first login to auth-login when the initial setup fails', async() => {
    process.env.rancherEnv = 'web';
    const next = jest.fn();

    await attemptFirstLogin(to as any, {} as any, next, { store: makeStore() } as any);

    expect(next).toHaveBeenCalledWith({ name: 'auth-login' });
  });

  it('skips the first-login setup when rancherEnv is desktop', async() => {
    process.env.rancherEnv = 'desktop';
    const next = jest.fn();

    await attemptFirstLogin(to as any, {} as any, next, { store: makeStore() } as any);

    expect(next).toHaveBeenCalledWith();
  });
});
