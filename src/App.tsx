import React, { useState, useEffect } from 'react';
import { Locale, Inquiry, InquiryStatus, MembershipPlan, Trainer, ServiceItem } from './types';
import { initialInquiries, initialPlans } from './data/gymData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutFacilities } from './components/AboutFacilities';
import { ServicesSection } from './components/ServicesSection';
import { PlansPricing } from './components/PlansPricing';
import { TrainersSection } from './components/TrainersSection';
import { ScheduleSection } from './components/ScheduleSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { GallerySection } from './components/GallerySection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { TrialBookingModal } from './components/TrialBookingModal';
import { AdminAccess } from './components/AdminAccess';
import { MemberDashboardModal } from './components/MemberDashboardModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { CustomCursor } from './components/CustomCursor';
import PageTransition from './components/motion/PageTransition';

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem('TITAN_LOCALE');
    return saved === 'ur' || saved === 'en' ? saved : 'en';
  });

  const [inquiries, setInquiries] = useState<Inquiry[]>(() => {
    const saved = localStorage.getItem('TITAN_INQUIRIES');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialInquiries;
      }
    }
    return initialInquiries;
  });

  const [plans, setPlans] = useState<MembershipPlan[]>(initialPlans);
  const [bookedClasses, setBookedClasses] = useState<string[]>([
    'Barbell Foundations & Deadlift Mechanics',
    'Titan Functional WOD',
  ]);

  const [isTrialOpen, setIsTrialOpen] = useState(false);
  const [preselectedPlan, setPreselectedPlan] = useState<MembershipPlan | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(() => window.location.pathname.endsWith('/admin') || window.location.pathname.endsWith('/admin/'));
  const [isMemberOpen, setIsMemberOpen] = useState(false);

  // Keep the dedicated /admin route in sync with browser navigation
  useEffect(() => {
    const syncAdminRoute = () => setIsAdminOpen(window.location.pathname.endsWith('/admin') || window.location.pathname.endsWith('/admin/'));
    window.addEventListener('popstate', syncAdminRoute);
    return () => window.removeEventListener('popstate', syncAdminRoute);
  }, []);

  const openAdminRoute = () => {
    if (window.location.pathname !== '/admin') window.history.pushState({}, '', '/admin');
    setIsAdminOpen(true);
    window.scrollTo(0, 0);
  };

  const closeAdminRoute = () => {
    if (window.location.pathname === '/admin') window.history.pushState({}, '', '/');
    setIsAdminOpen(false);
  };

  // Sync html attributes on locale change
  useEffect(() => {
    localStorage.setItem('TITAN_LOCALE', locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ur' ? 'rtl' : 'ltr';
  }, [locale]);

  // Persist inquiries
  useEffect(() => {
    localStorage.setItem('TITAN_INQUIRIES', JSON.stringify(inquiries));
  }, [inquiries]);

  const handleInquirySubmitted = (newInq: Inquiry) => {
    setInquiries((prev) => [newInq, ...prev]);
  };

  const handleUpdateInquiryStatus = (id: string, status: InquiryStatus, note?: string) => {
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === id ? { ...inq, status, ...(note !== undefined ? { internalNote: note } : {}) } : inq
      )
    );
  };

  const handleTogglePlanPublish = (planId: string) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, isPublished: !p.isPublished } : p))
    );
  };

  const handleSelectPlan = (plan: MembershipPlan) => {
    setPreselectedPlan(plan);
    setIsTrialOpen(true);
  };

  const handleBookTrainer = (trainer: Trainer) => {
    setPreselectedPlan(null);
    setIsTrialOpen(true);
  };

  const handleSelectService = (service: ServiceItem) => {
    setIsTrialOpen(true);
  };

  const handleBookingConfirmed = (className: string) => {
    if (!bookedClasses.includes(className)) {
      setBookedClasses((prev) => [className, ...prev]);
    }
  };

  const handleCancelClass = (className: string) => {
    setBookedClasses((prev) => prev.filter((c) => c !== className));
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#F5F7FA] selection:bg-[#B6F500] selection:text-[#0F1115]">
      {/* Premium Red Custom Animated Cursor (Desktop only) */}
      <CustomCursor />

      {/* Top Header */}
      <Header
        locale={locale}
        setLocale={setLocale}
        onOpenTrial={() => {
          setPreselectedPlan(null);
          setIsTrialOpen(true);
        }}
        onOpenMember={() => setIsMemberOpen(true)}
      />

      <PageTransition pageKey={locale} dir={locale === 'ur' ? -1 : 1}>
        <main>
          {(() => {
            const page = window.location.pathname.replace(/\\/+$/, '') || '/';
            const home = page === '/';
            if (page === '/about') return <AboutFacilities locale={locale} />;
            if (page === '/services') return <ServicesSection locale={locale} onSelectService={handleSelectService} />;
            if (page === '/plans') return <PlansPricing locale={locale} onSelectPlan={handleSelectPlan} />;
            if (page === '/trainers') return <TrainersSection locale={locale} onBookTrainer={handleBookTrainer} />;
            if (page === '/schedule') return <ScheduleSection locale={locale} onBookingConfirmed={handleBookingConfirmed} />;
            if (page === '/faq') return <FaqSection locale={locale} />;
            if (page === '/contact') return <ContactSection locale={locale} onInquirySubmitted={handleInquirySubmitted} />;
            if (home) return <>
              <Hero locale={locale} onOpenTrial={() => { setPreselectedPlan(null); setIsTrialOpen(true); }} />
              <TestimonialsSection locale={locale} />
              <GallerySection locale={locale} />
            </>;
            return <Hero locale={locale} onOpenTrial={() => { setPreselectedPlan(null); setIsTrialOpen(true); }} />;
          })()}
        </main>
      </PageTransition>

      {/* Footer */}
      <Footer
        locale={locale}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenMember={() => setIsMemberOpen(true)}
      />

      {/* Floating WhatsApp Action Button with pulse rings */}
      <WhatsAppButton locale={locale} />

      {/* Modals */}
      <TrialBookingModal
        isOpen={isTrialOpen}
        onClose={() => setIsTrialOpen(false)}
        locale={locale}
        preselectedPlan={preselectedPlan}
        onInquirySubmitted={handleInquirySubmitted}
      />

      {isAdminOpen && (
        <AdminAccess
          locale={locale}
          inquiries={inquiries}
          onUpdateInquiryStatus={handleUpdateInquiryStatus}
          plans={plans}
          onTogglePlanPublish={handleTogglePlanPublish}
          onClose={closeAdminRoute}
        />
      )}

      <MemberDashboardModal
        isOpen={isMemberOpen}
        onClose={() => setIsMemberOpen(false)}
        locale={locale}
        bookedClasses={bookedClasses}
        onCancelClass={handleCancelClass}
      />

    </div>
  );
}
