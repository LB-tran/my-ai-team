import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from '@/components/ui';

type Props = { children: ReactNode; fallback?: (reset: () => void) => ReactNode };
type State = { failed: boolean };

/** Bắt lỗi render không lường trước; không hiện chi tiết kỹ thuật cho người dùng. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Lỗi giao diện:', error, info.componentStack);
  }

  private reset = () => this.setState({ failed: false });

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback) return this.props.fallback(this.reset);
    return (
      <ErrorState
        title="Đã xảy ra lỗi hiển thị"
        message="Trang gặp lỗi không mong muốn. Bạn có thể thử lại hoặc tải lại trang."
        onRetry={this.reset}
      />
    );
  }
}
