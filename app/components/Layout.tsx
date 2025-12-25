import 'antd/dist/reset.css';
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router';
import type { ReactNode } from 'react';
import { StyleProvider } from '@ant-design/cssinjs';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => (
  <html lang='en'>
    <head>
      <meta charSet='utf-8' />
      <meta content='width=device-width, initial-scale=1' name='viewport' />
      <Meta />
      <Links />
    </head>
    <body>
      <StyleProvider hashPriority='high'>
        {children}
        <ScrollRestoration />
        <Scripts />
      </StyleProvider>
    </body>
  </html>
);
