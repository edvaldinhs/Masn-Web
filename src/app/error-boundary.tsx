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
        <div className="mx-auto max-w-xl p-6" role="alert">
          <h1 className="text-2xl font-bold">Algo deu errado</h1>
          <p className="mt-2">Não foi possível carregar esta tela. Recarregue a página para tentar de novo.</p>
          <button
            type="button"
            className="btn btn-primary mt-4 min-h-11 rounded-lg px-4"
            onClick={() => window.location.reload()}
          >
            Recarregar página
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
