import React from 'react';
import ReactDOM from 'react-dom/client';
import { PinnedPost } from './posts/pinned-post/PinnedPost';
import { trpc } from './trpc/client';
import { httpBatchLink } from '@trpc/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getPostData } from './utils/context';
import './index.css';
import { Background } from './components/Background';
import { ToastProvider } from './components/ToastManager';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TelemetryProvider } from './hooks/useTelemetry';
import { PixelFont } from './components/PixelFont';
import { LevelUpManager } from './components/LevelUpManager';
import { Game } from './components/Game';

const queryClient = new QueryClient();
const trpcClient = trpc.createClient({
  links: [httpBatchLink({ url: '/api/trpc' })],
});

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider
          maxToasts={5}
          defaultPosition="top-right"
          defaultDuration={4000}
        >
          <TelemetryProvider>{children}</TelemetryProvider>
        </ToastProvider>
      </QueryClientProvider>
    </trpc.Provider>
  );
};

window.addEventListener('error', (event) => {
  console.error('Global error caught:', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
    error: event.error,
  });
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', {
    reason: event.reason,
    promise: event.promise,
  });
});

const App = () => {
  const postData = getPostData();
  console.log('postData', postData);

  switch (postData?.type) {
    case 'pinned':
      return <PinnedPost />;
    case 'minesweeper':
      return <Game width={10} height={10} mines={10} />;
    default:
      return (
        <div className="flex items-center justify-center h-full w-full">
          <PixelFont>Unknown post type</PixelFont>
        </div>
      );
  }
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Providers>
      <ErrorBoundary
        onError={(_error, _errorInfo) => {
        }}
      >
        <Background />
        <LevelUpManager>
          <App />
        </LevelUpManager>
      </ErrorBoundary>
    </Providers>
  </React.StrictMode>
);
