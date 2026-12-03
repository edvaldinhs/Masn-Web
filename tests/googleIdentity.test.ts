import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/env', () => ({
  GOOGLE_CLIENT_ID: 'test-client-id.apps.googleusercontent.com',
}));

import { loadGoogleIdentityServices, setupGoogleButton } from '../src/lib/auth';

const GIS_SELECTOR = 'script[src="https://accounts.google.com/gsi/client"]';

function installGoogleStub() {
  const initialize = vi.fn();
  const renderButton = vi.fn();
  const prompt = vi.fn();
  window.google = { accounts: { id: { initialize, renderButton, prompt } } };
  return { initialize, renderButton, prompt };
}

afterEach(() => {
  delete window.google;
  document.querySelectorAll(GIS_SELECTOR).forEach((element) => element.remove());
});

describe('Google Identity Services', () => {
  it('não injeta o script quando o GIS já está disponível', async () => {
    installGoogleStub();

    await expect(loadGoogleIdentityServices()).resolves.toBe(true);
    expect(document.querySelector(GIS_SELECTOR)).toBeNull();
  });

  it('inicializa o botão com o Client ID e substitui o conteúdo do container', async () => {
    const stub = installGoogleStub();
    const container = document.createElement('div');
    container.innerHTML = '<button type="button">Botão antigo</button>';
    const onCredential = vi.fn();

    await expect(setupGoogleButton(container, onCredential)).resolves.toBe(true);

    expect(stub.initialize).toHaveBeenCalledWith(
      expect.objectContaining({
        client_id: 'test-client-id.apps.googleusercontent.com',
        locale: 'pt-BR',
        ux_mode: 'popup',
        callback: expect.any(Function),
      }),
    );
    expect(stub.renderButton).toHaveBeenCalledWith(
      container,
      expect.objectContaining({ text: 'continue_with', locale: 'pt-BR' }),
    );
    expect(container.querySelector('button')).toBeNull();

    const config = stub.initialize.mock.calls[0]?.[0] as {
      callback: (response: { credential: string }) => void;
    };
    config.callback({ credential: 'id-token-abc' });
    expect(onCredential).toHaveBeenCalledWith('id-token-abc');
  });

  it('descarta o script que falhou e recarrega do zero na próxima tentativa', async () => {
    const first = loadGoogleIdentityServices();
    const firstScript = document.querySelector<HTMLScriptElement>(GIS_SELECTOR);
    expect(firstScript).not.toBeNull();

    firstScript?.dispatchEvent(new Event('error'));
    await expect(first).resolves.toBe(false);
    expect(document.querySelector(GIS_SELECTOR)).toBeNull();

    const second = loadGoogleIdentityServices();
    const secondScript = document.querySelector<HTMLScriptElement>(GIS_SELECTOR);
    expect(secondScript).not.toBeNull();
    expect(secondScript).not.toBe(firstScript);

    secondScript?.dispatchEvent(new Event('error'));
    await expect(second).resolves.toBe(false);
    expect(document.querySelector(GIS_SELECTOR)).toBeNull();
  });
});
