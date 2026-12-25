import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SeasonalAtmosphere } from "@/components/SeasonalAtmosphere";
import { ChessPuzzleModal } from "@/components/ChessPuzzleModal";
import Index from "./pages/Index.tsx";
import Admin from "./pages/Admin.tsx";
import NotFound from "./pages/NotFound.tsx";

function PublicOverlays() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) {
    return null;
  }
  return (
    <>
      <SeasonalAtmosphere />
      <ChessPuzzleModal />
    </>
  );
}

const App = () => (
  <BrowserRouter>
    <PublicOverlays />
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/admin" element={<Admin />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    <Analytics />
  </BrowserRouter>
);

export default App;
