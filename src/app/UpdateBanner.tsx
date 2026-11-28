import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** Aviso de nova versão: com `registerType: 'prompt'`, a atualização é opt-in. */
export function UpdateBanner() {
  const { needRefresh, updateServiceWorker } = useRegisterSW();
  const [dismissed, setDismissed] = useState(false);

  if (!needRefresh[0] || dismissed) return null;

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <p className="font-semibold">Nova versão do Masn disponível.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary min-h-11 rounded-lg px-4"
          onClick={() => void updateServiceWorker(true)}
        >
          Atualizar agora
        </button>
        <button
          type="button"
          className="btn btn-secondary min-h-11 rounded-lg px-4"
          onClick={() => setDismissed(true)}
        >
          Agora não
        </button>
      </div>
    </div>
  );
}
