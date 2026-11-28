import { useCallback, useState } from 'react';
import type { LatLng } from '../lib/geo';

type GeoStatus = 'idle' | 'loading' | 'success' | 'denied' | 'unavailable';

interface GeoState {
  status: GeoStatus;
  coords?: LatLng;
  message?: string;
}

/** Solicita localização somente após ação explícita do usuário. */
export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ status: 'idle' });

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        status: 'unavailable',
        message: 'Este dispositivo não oferece localização. Informe as coordenadas manualmente.',
      });
      return;
    }
    setState({ status: 'loading' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: 'success',
          coords: { lat: position.coords.latitude, lng: position.coords.longitude },
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setState({
            status: 'denied',
            message:
              'Permissão de localização negada. Você pode informar o ponto manualmente no mapa.',
          });
        } else {
          setState({
            status: 'unavailable',
            message: 'Não foi possível obter sua localização. Tente novamente mais tarde.',
          });
        }
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  return { ...state, request };
}
