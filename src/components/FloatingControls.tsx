import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';

interface FloatingControlsProps {
  whatsappNumber: string;
}

export default function FloatingControls({ whatsappNumber }: FloatingControlsProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const cleanNumber = whatsappNumber.replace(/\D/g, '') || '919010098230';
  const whatsappHref = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    'Hello ANU Technologies, I would like to enquire about your computer courses.'
  )}`;

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#cfdbe9] bg-white text-[#0b1b3b] shadow-[0_10px_24px_-10px_rgba(11,27,59,0.35)] transition-all duration-200 hover:border-[#1d4ed8] hover:bg-[#0b1b3b] hover:text-white cursor-pointer ${
          showBackToTop
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ANU Technologies on WhatsApp"
        className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#16a34a] px-4 text-white shadow-[0_14px_28px_-10px_rgba(22,163,74,0.6)] transition-all duration-200 hover:bg-[#15803d] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden text-[13px] font-semibold sm:inline whitespace-nowrap">
          WhatsApp
        </span>
      </a>
    </div>
  );
}
