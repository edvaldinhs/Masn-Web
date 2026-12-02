import { Component, type ErrorInfo, type ReactNode } from 'react';
import { captureError } from '../lib/telemetry';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    captureError(error, { source: 'error-boundary', componentStack: info.componentStack });
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="page page--narrow error-page" role="alert">
          <p className="micro">Erro · Masn</p>
          <h1 className="error-page-title">Algo deu errado</h1>
          <p className="muted">Não foi possível carregar esta tela.</p>
          <div className="page-actions">
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Recarregar página
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
