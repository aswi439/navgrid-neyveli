import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import SplineBackground from "./components/ui/spline-background";
import ChatbotWidget from "./components/ChatbotWidget";

// Code-split all pages for instant initial load and fast page transitions
const Home = lazy(() => import("./pages/Home"));
const HouseLocator = lazy(() => import("./pages/HouseLocator"));
const LocateMyself = lazy(() => import("./pages/LocateMyself"));
const SmartCodeSearch = lazy(() => import("./pages/SmartCodeSearch"));
const ShopsTemples = lazy(() => import("./pages/ShopsTemples"));
const Shops = lazy(() => import("./pages/Shops"));
const Temples = lazy(() => import("./pages/Temples"));
const Schools = lazy(() => import("./pages/Schools"));
const AdminOffices = lazy(() => import("./pages/AdminOffices"));
const AdministrativeOffices = lazy(() => import("./pages/AdministrativeOffices"));
const MaintenanceOffices = lazy(() => import("./pages/MaintenanceOffices"));
const MaintenanceBlockSelector = lazy(() => import("./pages/MaintenanceBlockSelector"));
const PlacesOfWorship = lazy(() => import("./pages/PlacesOfWorship"));
const Churches = lazy(() => import("./pages/Churches"));
const Mosques = lazy(() => import("./pages/Mosques"));
const Parks = lazy(() => import("./pages/Parks"));
const CommunityHalls = lazy(() => import("./pages/CommunityHalls"));
const Transport = lazy(() => import("./pages/Transport"));
const Autos = lazy(() => import("./pages/Autos"));
const CabsTravels = lazy(() => import("./pages/CabsTravels"));
const ATMs = lazy(() => import("./pages/ATMs"));
const Fuel = lazy(() => import("./pages/Fuel"));
const NotFound = lazy(() => import("@/pages/NotFound"));

function PageLoader() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-teal-300 text-sm font-medium border border-white/15 shadow-[0_0_20px_rgba(20,184,166,0.2)]">
        <div className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
        <span>Loading…</span>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/locator"} component={HouseLocator} />
        <Route path={"/locate-myself"} component={LocateMyself} />
        <Route path={"/sac-search"} component={SmartCodeSearch} />
        <Route path={"/shops-temples"} component={ShopsTemples} />
        <Route path={"/shops"} component={Shops} />
        <Route path={"/temples"} component={Temples} />
        <Route path={"/schools"} component={Schools} />
        <Route path={"/places-of-worship"} component={PlacesOfWorship} />
        <Route path={"/churches"} component={Churches} />
        <Route path={"/mosques"} component={Mosques} />
        <Route path={"/parks"} component={Parks} />
        <Route path={"/public-amenities/transport"} component={Transport} />
        <Route path={"/public-amenities/transport/autos"} component={Autos} />
        <Route path={"/public-amenities/transport/cabs"} component={CabsTravels} />
        <Route path={"/public-amenities/atms"} component={ATMs} />
        <Route path={"/public-amenities/fuel"} component={Fuel} />
        <Route path={"/admin-offices/community-halls"} component={CommunityHalls} />
        <Route path={"/admin-offices"} component={AdminOffices} />
        <Route path={"/admin-offices/administrative"}>
          {() => <AdministrativeOffices />}
        </Route>
        <Route path={"/admin-offices/category/:category"}>
          {(params) => <AdministrativeOffices category={params.category} />}
        </Route>
        <Route path={"/admin-offices/maintenance"} component={MaintenanceOffices} />
        <Route path={"/admin-offices/maintenance/:slug"}>
          {(params) => <MaintenanceBlockSelector slug={params.slug ?? ""} />}
        </Route>
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </Suspense>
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
        defaultTheme="dark"
        // switchable
      >
        <SplineBackground />
        <TooltipProvider>
          <Toaster />
          <Router />
          <ChatbotWidget />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
