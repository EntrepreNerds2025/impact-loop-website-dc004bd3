import { lazy, Suspense, useLayoutEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";
import { AnalyticsTracker } from "@/lib/analytics";
import Index from "./pages/Index";

const About = lazy(() => import("./pages/About"));
const Work = lazy(() => import("./pages/Work"));
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const Services = lazy(() => import("./pages/Services"));
const Bookings = lazy(() => import("./pages/Bookings"));
const Contact = lazy(() => import("./pages/Contact"));

const NotFound = lazy(() => import("./pages/NotFound"));
const ImpactMediaHub = lazy(() => import("./pages/ImpactMediaHub"));
const HubExamples = lazy(() => import("./pages/HubExamples"));
const HubBlackCreekBHM = lazy(() => import("./pages/HubBlackCreekBHM"));
const HubCafcanOPKT = lazy(() => import("./pages/HubCafcanOPKT"));
const HubCafcanBYP = lazy(() => import("./pages/HubCafcanBYP"));
const HolidayCheer = lazy(() => import("./pages/HolidayCheer"));
const Research = lazy(() => import("./pages/Research"));
const NonprofitGrowthStudy = lazy(() => import("./pages/NonprofitGrowthStudy"));
const ReportMetricsThatMatter = lazy(() => import("./pages/ReportMetricsThatMatter"));
const CinematicImpactFilms = lazy(() => import("./pages/CinematicImpactFilms"));
const SignatureProduction = lazy(() => import("./pages/SignatureProduction"));
const AdaptAITraining = lazy(() => import("./pages/AdaptAITraining"));
const NonprofitAIWorkbook = lazy(() => import("./pages/NonprofitAIWorkbook"));
const ImpactVisibilitySystem = lazy(() => import("./pages/ImpactVisibilitySystem"));
const ImpactStandard = lazy(() => import("./pages/ImpactStandard"));
const StandardSpec = lazy(() => import("./pages/StandardSpec"));
const ImpactPage = lazy(() => import("./pages/ImpactPage"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const BlogCategory = lazy(() => import("./pages/BlogCategory"));
const BookingConfirmed = lazy(() => import("./pages/BookingConfirmed"));
const RescheduleBooking = lazy(() => import("./pages/RescheduleBooking"));
const CancelBooking = lazy(() => import("./pages/CancelBooking"));
const TropicanaFriendRaiser = lazy(() => import("./pages/proposals/TropicanaFriendRaiser"));
const ProposalCbccKenyaCanada = lazy(() => import("./pages/proposals/ProposalCbccKenyaCanada"));
const SampleContentRequests = lazy(() => import("./pages/admin/SampleContentRequests"));
const CaseStudyDeck = lazy(() => import("./pages/CaseStudyDeck"));
const StoryLoop = lazy(() => import("./pages/StoryLoop"));
const StoryLoopResult = lazy(() => import("./pages/StoryLoopResult"));
const StoryLoopSessions = lazy(() => import("./pages/admin/StoryLoopSessions"));

const queryClient = new QueryClient();

// Do not carry the homepage scroll offset into a case study or booking form.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  useLayoutEffect(() => {
    if (navigation !== "POP" && !hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, navigation]);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnalyticsTracker />
        <Suspense fallback={<div role="status" className="min-h-screen bg-impact-dark grid place-items-center text-white">Loading…</div>}>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="/services" element={<Services />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/contact" element={<Contact />} />

            <Route path="/booking-confirmed" element={<BookingConfirmed />} />
            <Route path="/booking/reschedule/:token" element={<RescheduleBooking />} />
            <Route path="/booking/cancel/:token" element={<CancelBooking />} />
            <Route path="/impact-media-hub" element={<ImpactMediaHub />} />
            <Route path="/holidaycheer" element={<HolidayCheer />} />
            <Route path="/hub/demo" element={<HubBlackCreekBHM />} />
            <Route path="/hub/examples" element={<HubExamples />} />
            <Route path="/hub/corporate-demo" element={<HubBlackCreekBHM />} />
            <Route path="/hub/black-creek-bhm" element={<HubBlackCreekBHM />} />
            <Route path="/hub/story-cafcan" element={<HubCafcanOPKT />} />
            <Route path="/hub/cafcan-byp-newtonbrook" element={<HubCafcanBYP />} />
            <Route path="/hub/cafcan-black-youth" element={<Navigate to="/hub/cafcan-byp-newtonbrook" replace />} />
            <Route path="/hub/story-cafcan/*" element={<HubCafcanOPKT />} />
            <Route path="/hub/cafcan-opkt" element={<Navigate to="/hub/story-cafcan" replace />} />
            <Route path="/hub/cafcan" element={<Navigate to="/hub/story-cafcan" replace />} />
            <Route path="/hub/cafcan/*" element={<Navigate to="/hub/story-cafcan" replace />} />
            <Route path="/hub/cafcan-opkt/*" element={<Navigate to="/hub/story-cafcan" replace />} />
            <Route path="/hub/cafcan-opkt-hub" element={<Navigate to="/hub/story-cafcan" replace />} />
            <Route path="/hub/cafcan-hub" element={<Navigate to="/hub/story-cafcan" replace />} />
            <Route path="/research" element={<Research />} />
            <Route path="/nonprofit-growth-study" element={<NonprofitGrowthStudy />} />
            <Route path="/growth-study" element={<Navigate to="/nonprofit-growth-study" replace />} />
            <Route path="/research/metrics-that-matter-2026" element={<ReportMetricsThatMatter />} />
            <Route path="/cinematic-impact-films" element={<CinematicImpactFilms />} />
            <Route path="/impact-story-capture" element={<CinematicImpactFilms />} />
            <Route path="/signature-production" element={<SignatureProduction />} />
            <Route path="/signature-productions" element={<Navigate to="/signature-production" replace />} />
            <Route path="/signature" element={<Navigate to="/signature-production" replace />} />
            <Route path="/adapt-ai-training" element={<AdaptAITraining />} />
            <Route path="/adapt" element={<Navigate to="/adapt-ai-training" replace />} />
            <Route path="/nonprofit-ai-workbook" element={<NonprofitAIWorkbook />} />
            <Route path="/workbook" element={<Navigate to="/nonprofit-ai-workbook" replace />} />
            <Route path="/impact-visibility-system" element={<ImpactVisibilitySystem />} />
            <Route path="/impact-standard" element={<ImpactStandard />} />
            <Route path="/impact-standard/spec" element={<StandardSpec />} />
            <Route path="/the-impact-standard" element={<Navigate to="/impact-standard" replace />} />
            <Route path="/impact/:slug" element={<ImpactPage />} />
            <Route path="/admin/sample-content-requests" element={<SampleContentRequests />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/category/:categorySlug" element={<BlogCategory />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            {/* Unlisted proposal routes - not in nav, not in sitemap, noindex via meta */}
            <Route path="/proposals/tropicana-friendraiser" element={<TropicanaFriendRaiser />} />
            <Route path="/proposals/cbcc-kenya-canada" element={<ProposalCbccKenyaCanada />} />
            <Route path="/case-studies" element={<CaseStudyDeck />} />
            <Route path="/loop" element={<StoryLoop />} />
            <Route path="/loop/result/:id" element={<StoryLoopResult />} />
            <Route path="/admin/loop-sessions" element={<StoryLoopSessions />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
