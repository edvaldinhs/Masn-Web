/** Substituto do módulo virtual do PWA para Vitest/jsdom. */
export function useRegisterSW() {
  return {
    needRefresh: [false, () => undefined] as const,
    offlineReady: [false, () => undefined] as const,
    updateServiceWorker: async (_reload?: boolean) => undefined,
  };
}
