// src/context/PageHeaderContext.jsx
import { createContext, useContext, useState } from 'react';

// Create context
const PageHeaderContext = createContext();

// Provider component
export const PageHeaderProvider = ({ children }) => {
  const [title, setTitle] = useState(''); // default empty

  return (
    <PageHeaderContext.Provider value={{ title, setTitle }}>
      {children}
    </PageHeaderContext.Provider>
  );
};

// Hook to use the context
export const usePageHeader = () => useContext(PageHeaderContext);
