import { Outlet } from 'react-router';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { appLinks } from './utils/links';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StyleProvider } from '@ant-design/cssinjs';
import { AppHeader } from './components/Header';

export const links = appLinks;

export { Layout, ErrorBoundary };

export default function App() {
  return (
    <AppProvider>
      <AppHeader />
      <main className='container mx-auto p-4'>
        <Outlet />
      </main>
    </AppProvider>
  );
}
