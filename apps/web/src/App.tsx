import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import GlobalSiteLayout from "./components/site/GlobalSiteLayout";
import WebsitePage from "./pages/WebsitePage";
import MenuPage from "./pages/MenuPage";
import ClientPage from "./pages/ClientPage";
import TakeawayPage from "./pages/TakeawayPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GlobalSiteLayout />}>
          <Route path="/:slug" element={<WebsitePage />} />
          <Route path="/:slug/cardapio" element={<MenuPage />} />
          <Route path="/:slug/reservas" element={<ClientPage />} />
          <Route path="/:slug/takeaway" element={<TakeawayPage />} />

          {/* ESTAS É QUE FALTAVAM - por isso clicavas e não acontecia nada */}
          <Route path="/:slug/inicio" element={<WebsitePage />} />
          <Route path="/:slug/sobre" element={<WebsitePage />} />
          <Route path="/:slug/galeria" element={<WebsitePage />} />
          <Route path="/:slug/eventos" element={<WebsitePage />} />
          <Route path="/:slug/blog" element={<WebsitePage />} />
          <Route path="/:slug/contactos" element={<WebsitePage />} />
        </Route>

        <Route path="/" element={<Navigate to="/alive" replace />} />
        <Route path="*" element={<Navigate to="/alive" replace />} />
      </Routes>
    </BrowserRouter>
  );
}