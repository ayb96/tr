import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Product } from '~/models/Product';
import { generateFakeProducts } from '~/utils/fakeData';

interface AppContextType {
  products: Product[];
  getProductById: (id: string) => Product | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [products] = useState<Product[]>(() => generateFakeProducts());

  const getProductById = (id: string) => products.find((p) => p.id === id);

  return (
    <AppContext.Provider
      value={{
        products,
        getProductById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
