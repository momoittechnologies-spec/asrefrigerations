import React, { useState } from 'react';
import { ChevronDown, Phone, MessageSquare } from 'lucide-react';
import { CityId, CITIES_DATA } from '../data/citiesData';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const BASE_FAQS: FAQItem[] = [
  {
    category: 'Doorstep Service',
    question: 'Can I book an AC or appliance service online for someone else?',
    answer:
      'Online bookings should be placed by the resident at the service address. To schedule on behalf of a parent, tenant, or friend, please call our direct dispatch helpline so we can coordinate arrival and inspection approval cleanly.'
  },
  {
    category: 'Doorstep Service',
    question: 'How quickly does an AS Refrigerations technician reach my doorstep?',
    answer:
      'We target 60-minute arrival across central city localities, with same-day dispatch across surrounding service towns and neighborhoods.'
  },
  {
    category: 'Billing & Charges',
    question: 'How does the diagnostic visiting charge work? Is it extra?',
    answer:
      'The visiting charge covers a full physical inspection with digital manifold gauges and testing instruments. When you approve the repair quote, 100% of the visiting fee is waived and adjusted into your final bill.'
  },
  {
    category: 'AC Cleaning',
    question: 'What is the difference between a normal wash and AS 120-Bar Foam Jet Wash?',
    answer:
      'Normal brushing cleans only outer filters. Our 120-bar jet wash mounts a waterproof catchment jacket around the indoor unit, applies antibacterial foam to dissolve fungal buildup, and flushes deep evaporator fins and drain pipes without wall spills.'
  },
  {
    category: 'Gas Charging',
    question: 'Why avoid unbranded refrigerant gas refilling?',
    answer:
      'Mixed or unsealed gas introduces moisture that degrades compressor oil. We perform nitrogen leak checks and refill factory-sealed R-32, R-410A, R-22, R-134a, or R-600a backed by a 30-day warranty.'
  },
  {
    category: 'Warranty & Guarantee',
    question: 'What if the same fault returns after repair?',
    answer:
      'Every completed job includes a 30-day workmanship warranty. If the serviced issue recurs within 30 days, our lead engineer returns and fixes it with zero repeat labor charges.'
  },
  {
    category: 'Offers & Discounts',
    question: 'How do I use the ₹100 Instagram follower discount?',
    answer:
      'Follow @asrefrigerations.kadapa on Instagram and enter promo code INSTA100 in the booking form or show our technician at your doorstep.'
  }
];

interface FAQSectionProps {
  selectedCity?: CityId;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ selectedCity = 'kadapa' }) => {
  const cityConfig = CITIES_DATA[selectedCity];
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const cityFaqs = BASE_FAQS.map((item) => {
    if (item.question.includes('reach my doorstep')) {
      return {
        ...item,
        question: `How fast can a technician reach my home in ${cityConfig.name}?`,
        answer:
          selectedCity === 'bangalore'
            ? 'From our Kammanahalli Branch Hub, technicians arrive within 60 minutes across Kammanahalli, Kalyan Nagar, Banaswadi, HRBR Layout, Hennur, HBR Layout, and Ramamurthy Nagar.'
            : 'We target 60-minute arrival across Kadapa City (Mariapuram, Chinna Chowk, RTC Bus Stand, RIMS Road, NGO Colony) and provide same-day visits across Proddatur, Pulivendula, Badvel, Rayachoty, Jammalamadugu, and all district mandals.'
      };
    }
    if (item.question.includes('diagnostic visiting charge')) {
      return {
        ...item,
        question: `How does the ₹${cityConfig.diagnosticFee} visiting charge work in ${cityConfig.name}?`,
        answer: `The ₹${cityConfig.diagnosticFee} inspection fee covers on-site physical diagnosis and digital testing. If you approve our repair quote and proceed, the entire ₹${cityConfig.diagnosticFee} fee is waived and adjusted into your final bill.`
      };
    }
    return item;
  });

  const categories = ['all', 'Doorstep Service', 'Billing & Charges', 'AC Cleaning', 'Gas Charging', 'Warranty & Guarantee'];
  const filtered =
    activeCategory === 'all'
      ? cityFaqs
      : cityFaqs.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      className="py-14 sm:py-20 bg-gradient-to-b from-white via-[#F4F9FF] to-[#EEF7FF] border-b border-sky-100/80 scroll-mt-16"
    >
      <div className="max-w-7xl xl:max-w-[1460px] 2xl:max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start text-left">
          {/* Left Sticky Summary Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#C81E1E]">
                Customer Support
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#111318] mt-1.5">
                Common Questions, Clear Answers
              </h2>
              <p className="text-sm text-[#525866] mt-2 leading-relaxed">
                Straightforward terms on arrival timing, diagnostic fees, genuine refrigerants, and
                your 30-day warranty in {cityConfig.name}.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F7] border border-[#E5E7EB] space-y-3">
              <div className="text-xs font-bold text-[#0F172A]">
                Need immediate phone assistance?
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:+${cityConfig.phoneRaw}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold font-mono-num transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{cityConfig.phone}</span>
                </a>
                <a
                  href={`https://wa.me/${cityConfig.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#0F172A]/40 text-xs font-semibold text-[#0F172A] transition"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Accordion Column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setOpenIndex(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition shrink-0 cursor-pointer border ${
                    activeCategory === cat
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-[#F5F5F7] text-[#525866] border-[#E5E7EB] hover:text-[#0F172A]'
                  }`}
                >
                  {cat === 'all' ? 'All Topics' : cat}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filtered.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={item.question}
                    className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F5F5F7]/70 transition"
                    >
                      <span className="text-sm font-bold text-[#0F172A]">{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#525866] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#0F172A]' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-4 pt-0 text-xs sm:text-sm text-[#525866] leading-relaxed border-t border-[#E5E7EB] animate-fadeIn">
                        <div className="pt-3">{item.answer}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
