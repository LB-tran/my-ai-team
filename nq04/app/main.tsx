import './lib/zod-cau-hinh';
import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import '@/styles/index.css';
import { PhienProvider } from './lib/phien';
import { queryClient } from './lib/query-client';
import { router } from './router';

const goc = document.getElementById('goc');
if (goc) {
  createRoot(goc).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <PhienProvider>
          <RouterProvider router={router} />
        </PhienProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
