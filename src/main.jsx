import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { NotificationsProvider } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import 'dayjs/locale/id';
import { store } from '@/app/store';
import { theme } from '@/app/theme';
import App from './App';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false, staleTime: 0 } },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MantineProvider theme={theme} withGlobalStyles withNormalizeCSS>
          <NotificationsProvider position="top-right" autoClose={3500}>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </NotificationsProvider>
        </MantineProvider>
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
);
