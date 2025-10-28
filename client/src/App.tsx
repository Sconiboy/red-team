import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Targets from "./pages/Targets";
import AttackLibrary from "./pages/AttackLibrary";
import RunTests from "./pages/RunTests";
import TestResults from "./pages/TestResults";
import Updates from "./pages/Updates";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/targets" component={Targets} />
      <Route path="/attacks" component={AttackLibrary} />
      <Route path="/test" component={RunTests} />
      <Route path="/results" component={TestResults} />
      <Route path="/results/:id" component={TestResults} />
      <Route path="/updates" component={Updates} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
