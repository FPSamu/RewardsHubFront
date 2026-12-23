import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_URL } from '../utils/appUrl';
import authService from '../services/authService';
import SEO from '../components/SEO';

import { CounterOpening } from '../components/home/CounterOpening';
import { RewardsSection } from '../components/home/RewardsSection';
import { Marquee } from '../components/home/Marquee';
import { FeaturesSection } from '../components/home/FeaturesSection';
import { ClientsSection } from '../components/home/ClientsSection';
import { PricingSection } from '../components/home/PricingSection';
import { FaqSection } from '../components/home/FaqSection';
import { ClosingSection, SiteFooter } from '../components/home/ClosingSection';
import '../components/home/sections.css';

function Landing() {
  const navigate = useNavigate();

  useEffect(() => {
    // Auth redirect
    const token = authService.getToken();
    if (token) {
      const userType = localStorage.getItem('userType');
      navigate(userType === 'business' ? '/business/dashboard' : '/client/dashboard');
    }
  }, [navigate]);

  return (
    // overflow-x-clip y no -hidden: con hidden, la apertura fija (sticky) deja de funcionar
    <div className="rhl min-h-screen overflow-x-clip">
      <SEO
        title="RewardsHub - Plataforma de Recompensas y Fidelización para Negocios"
        description="Conecta con tus clientes y fideliza con RewardsHub. Sistema de puntos y recompensas diseñado para pequeños y grandes negocios."
        keywords="recompensas, fidelización, puntos, lealtad, negocios, clientes, QR, programa de puntos, descuentos, premios, loyalty program, programa de lealtad"
        image="https://rewards-hub-app.s3.us-east-2.amazonaws.com/app/logoRewardsHub.png"
        type="website"
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "name": "RewardsHub",
              "url": APP_URL + "/",
              "logo": "https://rewards-hub-app.s3.us-east-2.amazonaws.com/app/logoRewardsHub.png",
              "description": "Plataforma universal para programas de lealtad y fidelización entre negocios y clientes",
              "foundingDate": "2024",
              "contactPoint": {
                "@type": "ContactPoint",
                "contactType": "Customer Service",
                "availableLanguage": ["Spanish", "English"]
              }
            },
            {
              "@type": "WebSite",
              "name": "RewardsHub",
              "url": APP_URL + "/"
            }
          ]
        }}
      />

      <main>
        <CounterOpening />
        <RewardsSection />
        <Marquee />
        <FeaturesSection />
        <ClientsSection />
        <PricingSection />
        <FaqSection />
        <ClosingSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export default Landing;
