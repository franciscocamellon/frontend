import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { OccurrencesHydrator } from "@/components/providers/OccurrencesHydrator";
import Index from "./pages/Index";
import Residuos from "./pages/Residuos";
import MeusRegistros from "./pages/MeusRegistros";
import Dashboard from "./pages/Dashboard";
import Sugestoes from "./pages/Sugestoes";
import Sobre from "./pages/Sobre";
import Perfil from "./pages/Perfil";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <OccurrencesHydrator />
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/residuos" element={<Residuos />} />
          <Route path="/meus-registros" element={<MeusRegistros />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/sugestoes" element={<Sugestoes />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/perfil" element={<Perfil />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
