import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '../components/ui/Button';

/** Aviso de nova versão: com `registerType: 'prompt'`, a atualização é opt-in. */
export function UpdateBanner() {
  const { needRefresh, updateServiceWorker } = useRegisterSW();
  const [dismissed, setDismissed] = useState(false);

  if (!needRefresh[0] || dismissed) return null;

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <p className="update-banner-title">Nova versão do Masn disponível.</p>
      <div className="update-banner-actions">
        <Button onClick={() => void updateServiceWorker(true)}>Atualizar agora</Button>
        <Button variant="secondary" onClick={() => setDismissed(true)}>
          Agora não
        </Button>
      </div>
    </div>
  );
}
