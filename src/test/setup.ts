import './storageShim';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { resetApiClientState } from '../lib/apiClient';
import { useDraftStore } from '../store/draft';
import { useUiStore } from '../store/ui';
import { requestLog } from './handlers';
import { server } from './server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'warn' });
});

beforeEach(() => {
  document.cookie = 'masn_csrf=; Max-Age=0; path=/';
  document.cookie = 'masn_csrf=test-csrf-token; path=/';
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  requestLog.length = 0;
  localStorage.clear();
  document.cookie = 'masn_csrf=; Max-Age=0; path=/';
  document.cookie = 'masn_csrf=test-csrf-token; path=/';
  resetApiClientState();
  useUiStore.getState().resetFilters();
  useUiStore.getState().setMapClick(null);
  useUiStore.getState().setListOpen(false);
  useUiStore.getState().announce('');
  useDraftStore.setState({ draft: null, step: 0, editingId: undefined, submissions: [] });
});

afterAll(() => {
  server.close();
});
