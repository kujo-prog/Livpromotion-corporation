import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Recruit from "./pages/Recruit";
import Company from "./pages/Company";
import Csr from "./pages/Csr";
import Governance from "./pages/Governance";
import Faq from "./pages/Faq";
import Contact from "./pages/Contact";
import CaseStudies from "./pages/CaseStudies";
import Media from "./pages/Media";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import SecurityPolicy from "./pages/SecurityPolicy";
import DxStrategy from "./pages/DxStrategy";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";
import InterviewTopicDetail from "./pages/InterviewTopicDetail";
import { useEffect } from "react";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);
  return null;
}
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <>
      <ScrollToTop />
      <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/services"} component={Services} />
      <Route path={"/recruit"} component={Recruit} />
      <Route path={"/company"} component={Company} />
      <Route path={"/csr"} component={Csr} />
      <Route path={"/governance"} component={Governance} />
      <Route path={"/faq"} component={Faq} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/cases"} component={CaseStudies} />
      <Route path={"/media"} component={Media} />
      <Route path={"/privacy-policy"} component={PrivacyPolicy} />
      <Route path={"/security-policy"} component={SecurityPolicy} />
      <Route path={"/dx-strategy"} component={DxStrategy} />
      <Route path={"/news"} component={News} />
      <Route path={"/news/:id"} component={NewsDetail} />
      <Route path={"/interview-topics/:id"} component={InterviewTopicDetail} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
      </Switch>
    </>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
