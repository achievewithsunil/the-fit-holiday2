import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMessage = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(displayMessage);
      if (parsed && typeof parsed.error === 'string') {
        displayMessage = parsed.error.includes('Missing or insufficient permissions')
          ? 'You do not have permission to perform this action. Please sign in with an authorized consultant account.'
          : parsed.error;
      }
    } catch {
      // Keep original message if not JSON
    }
    return { hasError: true, errorMessage: displayMessage };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface px-4 py-12">
          <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-4">
            <h1 className="font-headline text-xl font-bold text-light-on-surface">
              Something went wrong
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
