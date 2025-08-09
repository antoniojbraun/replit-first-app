import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import AuthGate from "./components/AuthGate";
import ProtectedRoute from "./components/ProtectedRoute";
import Header from "./components/Header";
import BottomTabs from "./components/BottomTabs";
import { ThemeProvider } from "./theme/ThemeProvider";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import HelpPage from "./pages/HelpPage";
import NotFound from "./pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/help" component={HelpPage} />
      <Route path="/profile">
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <AuthGate>
            <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-neutral-900 transition-colors">
              <Header />
              <main className="flex-1 pb-20">
                <Router />
              </main>
              <BottomTabs />
            </div>
            <Toaster />
          </AuthGate>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
