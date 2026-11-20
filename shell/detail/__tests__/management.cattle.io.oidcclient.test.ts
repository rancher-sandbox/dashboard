import OidcClient from '@shell/detail/management.cattle.io.oidcclient.vue';

jest.mock('clipboard-polyfill', () => ({ writeText: jest.fn() }));

describe('view: management.cattle.io.oidcclient', () => {
  it.each([
    ['no client secret id when the client has null relationships', null, undefined],
    ['the client secret id when the client owns the secret', [{
      rel: 'owner', state: 'active', toType: 'secret', toId: 'cattle-oidc-client-secrets/client-1'
    }], 'cattle-oidc-client-secrets/client-1'],
  ])('should find %s', (_, relationships, expected) => {
    const id = (OidcClient as any).computed.clientSecretId.call({ value: { metadata: { relationships } } });

    expect(id).toStrictEqual(expected);
  });
});
