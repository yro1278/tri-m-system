
  import { createRoot } from "react-dom/client";
  import { BrowserRouter, Routes, Route } from "react-router";
  import App from "./app/App.tsx";
  import UserApp from "./app/user/UserApp.tsx";
  import LoginPage from "./app/components/LoginPage.tsx";
  import { AuthProvider, useAuth } from "./lib/auth.tsx";
  import { ThemeProvider } from "./lib/theme.tsx";
  import "./styles/index.css";

  function RootRouter() {
    const { isAuthenticated, user } = useAuth();
    if (!isAuthenticated) return <LoginPage />;
    if (user?.role?.toLowerCase().includes("admin")) return <App />;
    return <UserApp />;
  }

  createRoot(document.getElementById("root")!).render(
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/*" element={<RootRouter />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
