// 📁 client/src/auth/AuthContext.jsx
import { createContext } from 'react';

const AuthContext = createContext({
  user: null,
  accessToken: null,
});

export default AuthContext;
