import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import GlobalSiteLayout from "./components/site/GlobalSiteLayout";

const ModuleAwareWebsitePage = lazy(() => import("./pages/ModuleAwareWebsitePage"));
const ClientPage = lazy(() => import("./pages/ClientPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const BoutiquePage = lazy(() => import("./pages/BoutiquePage"));
const SubscriptionPage = lazy(() => import("./pages/SubscriptionPage"));
const SuperAdminPage = lazy(() => import("./pages/SuperAdminPage"));
const BusinessModulesPage = lazy(() => import("./pages/BusinessModulesPage"));
const TenantSiteContentPage = lazy(() => import("./pages/TenantSiteContentPage"));
const AboutPage = lazy(() => import("./pages/site/AboutPage"));
const ServicesListPage = lazy(() => import("./pages/site/ServicesListPage"));
const ServiceDetailPage = lazy(() => import("./pages/site/ServiceDetailPage"));
const TestimonialsPage = lazy(() => import("./pages/site/TestimonialsPage"));
const FaqPage = lazy(() => import("./pages/site/FaqPage"));
const ContactPage = lazy(() => import("./pages/site/ContactPage"));
const LocationPage = lazy(() => import("./pages/site/LocationPage"));
const PrivacyPage = lazy(() => import("./pages/site/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/site/TermsPage"));
const BlogPage = lazy(() => import("./pages/site/BlogPage"));
const BlogPostPage = lazy(() => import("./pages/site/BlogPostPage"));
const GalleryPage = lazy(() => import("./pages/site/GalleryPage"));
const EventsPage = lazy(() => import("./pages/site/EventsPage"));
const TakeawayPage = lazy(() => import("./pages/TakeawayPage"));
const MenuPage = lazy(() => import("./pages/MenuPage"));

function Loading() {
  return <div style={{ minHeight: "60vh", display: "grid", placeItems: "center", color: "#6b635e" }}>A carregar...</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Navigate to="/sara" replace />} />
          <Route path="/super-admin" element={<SuperAdminPage />} />
          <Route path="/super-admin/modulos" element={<BusinessModulesPage />} />
          <Route path="/:slug/admin/website" element={<TenantSiteContentPage />} />

          {/* TODAS AS PÁGINAS DO SITE COM A MESMA ANIMAÇÃO */}
          <Route element={<GlobalSiteLayout />}>
            <Route path="/:slug" element={<ModuleAwareWebsitePage />} />
            <Route path="/:slug/sobre" element={<AboutPage />} />
            <Route path="/:slug/servicos" element={<ServicesListPage />} />
            <Route path="/:slug/servicos/:id" element={<ServiceDetailPage />} />
            <Route path="/:slug/depoimentos" element={<TestimonialsPage />} />
            <Route path="/:slug/faq" element={<FaqPage />} />
            <Route path="/:slug/contactos" element={<ContactPage />} />
            <Route path="/:slug/localizacao" element={<LocationPage />} />
            <Route path="/:slug/privacidade" element={<PrivacyPage />} />
            <Route path="/:slug/termos" element={<TermsPage />} />
            <Route path="/:slug/blog" element={<BlogPage />} />
            <Route path="/:slug/blog/:postSlug" element={<BlogPostPage />} />
            <Route path="/:slug/galeria" element={<GalleryPage />} />
            <Route path="/:slug/eventos" element={<EventsPage />} />
            <Route path="/:slug/takeaway" element={<TakeawayPage />} />
            <Route path="/:slug/loja" element={<BoutiquePage />} />
            <Route path="/:slug/loja/:productId" element={<BoutiquePage />} />
            <Route path="/:slug/reservas" element={<ClientPage />} />

            {/* CARDÁPIO DIGITAL */}
            <Route path="/:slug/cardapio" element={<MenuPage />} />
            {/* Atalho antigo */}
            <Route path="/:slug/menu" element={<MenuPage />} />
          </Route>

          <Route path="/:slug/admin" element={<AdminPage />} />
          <Route path="/:slug/planos" element={<SubscriptionPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}