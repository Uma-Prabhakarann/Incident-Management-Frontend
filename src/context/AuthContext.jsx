
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("nexora_token")
  );

  const [user, setUser] = useState(() => {
    const email = sessionStorage.getItem("nexora_email");
    const role = sessionStorage.getItem("nexora_role");

    return email ? { email, role } : null;
  });

  const login = (authData) => {
    sessionStorage.setItem("nexora_token", authData.token);
    sessionStorage.setItem("nexora_email", authData.email);
    sessionStorage.setItem("nexora_role", authData.role);

    setToken(authData.token);
    setUser({
      email: authData.email,
      role: authData.role,
    });
  };

  const logout = () => {
    sessionStorage.removeItem("nexora_token");
    sessionStorage.removeItem("nexora_email");
    sessionStorage.removeItem("nexora_role");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout,
        isAuthenticated: Boolean(token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
