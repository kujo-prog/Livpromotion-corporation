import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Head from "./components/Head";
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
import { PAGE_ROUTES, type PageKey } from "@shared/site";

const pages = {
  home: Home, services: Services, recruit: Recruit, company: Company, csr: Csr,
  governance: Governance, faq: Faq, contact: Contact, cases: CaseStudies,
  media: Media, privacy: PrivacyPolicy, security: SecurityPolicy, dx: DxStrategy,
  news: News, newsDetail: NewsDetail, interviewDetail: InterviewTopicDetail, notFound: NotFound,
} satisfies Record<PageKey, React.ComponentType>;

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); }, [location]);
  return null;
}
function PageRouter() {
  return <><ScrollToTop /><Head /><Switch>
    {PAGE_ROUTES.map(route => <Route key={route.path} path={route.path} component={pages[route.key]} />)}
    <Route component={NotFound} />
  </Switch></>;
}
function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider>
    <Toaster /><PageRouter />
  </TooltipProvider></ThemeProvider></ErrorBoundary>;
}
export default App;
