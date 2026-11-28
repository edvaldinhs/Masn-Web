import { useState } from 'react';
import { api, uploadEvidence } from '../../lib/apiClient';
import { useUiStore } from '../../store/ui';
import type { PresignData } from '../../types/api';

const MAX_SIZE = 5 * 1024 * 1024;

/** Presign → PUT na URL assinada → guarda somente a key no formulário. */
export function useEvidenceUpload(onKey: (index: number, key: string) => void) {
  const [uploading, setUploading] = useState<number | null>(null);
  const [error, setError] = useState('');
  const announce = useUiStore((state) => state.announce);

  const upload = async (index: number, file?: File) => {
    if (!file) return;
    setError('');
    if (file.size > MAX_SIZE) {
      setError('A imagem deve ter no máximo 5 MB.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Escolha um arquivo de imagem.');
      return;
    }
    setUploading(index);
    try {
      const response = await api.post<{ data: PresignData }>('/uploads/presign', {
        contentType: file.type,
        size: file.size,
      });
      const key = await uploadEvidence(response.data, file);
      onKey(index, key);
      announce('Foto-evidência anexada.');
    } catch {
      setError('Não foi possível enviar a foto. Tente novamente.');
    } finally {
      setUploading(null);
    }
  };

  return { uploading, error, upload };
}
