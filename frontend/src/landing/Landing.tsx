import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronRight,
  Globe,
  KanbanSquare,
  Languages,
  MessageCircle,
  Play,
  Plus,
  Shield,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { Language } from "../api/client";
import { TranslationKey, translations } from "../i18n/translations";
import "./Landing.css";

type LandingProps = {
  language: Language;
  onChangeLanguage: (language: Language) => void;
  onGoToLogin: (mode: "login" | "register") => void;
};

const FEATURES: Array<{ key: string; iconKey: "pipeline" | "whatsapp" | "metrics" | "followUps" | "bilingual" | "secure" }> = [
  { key: "featurePipeline", iconKey: "pipeline" },
  { key: "featureWhatsapp", iconKey: "whatsapp" },
  { key: "featureMetrics", iconKey: "metrics" },
  { key: "featureFollowUps", iconKey: "followUps" },
  { key: "featureBilingual", iconKey: "bilingual" },
  { key: "featureSecure", iconKey: "secure" },
];

const FAQ_KEYS: Array<{ q: TranslationKey; a: TranslationKey }> = [
  { q: "faq1Q", a: "faq1A" },
  { q: "faq2Q", a: "faq2A" },
  { q: "faq3Q", a: "faq3A" },
  { q: "faq4Q", a: "faq4A" },
];

function FeatureIcon({ iconKey }: { iconKey: typeof FEATURES[number]["iconKey"] }) {
  switch (iconKey) {
    case "pipeline":
      return <KanbanSquare size={22} />;
    case "whatsapp":
      return <MessageCircle size={22} />;
    case "metrics":
      return <BarChart3 size={22} />;
    case "followUps":
      return <CheckCircle2 size={22} />;
    case "bilingual":
      return <Languages size={22} />;
    case "secure":
      return <Shield size={22} />;
  }
}

function Landing({ language, onChangeLanguage, onGoToLogin }: LandingProps) {
  const t = (key: TranslationKey) => translations[language][key];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Mockup data — bilingual
  const mockColumns =
    language === "es"
      ? [
          { title: "Nuevo", count: 3, won: false, leads: [
            { name: "María López", source: "Instagram · +52 55...", value: "$1,200" },
            { name: "Carlos Ruiz", source: "WhatsApp · +57 31...", value: "$850" },
            { name: "Ana Pérez", source: "Instagram · +52 33...", value: "$2,400" },
          ]},
          { title: "Contactado", count: 2, won: false, leads: [
            { name: "Luis García", source: "Instagram · +52 81...", value: "$3,100" },
            { name: "Sofía Martín", source: "WhatsApp · +52 55...", value: "$1,750" },
          ]},
          { title: "Ganado", count: 2, won: true, leads: [
            { name: "Diego Torres", source: "Instagram · +52 99...", value: "$5,800" },
            { name: "Elena Vega", source: "WhatsApp · +52 44...", value: "$2,200" },
          ]},
        ]
      : [
          { title: "New", count: 3, won: false, leads: [
            { name: "Maria Lopez", source: "Instagram · +52 55...", value: "$1,200" },
            { name: "Carlos Ruiz", source: "WhatsApp · +57 31...", value: "$850" },
            { name: "Ana Perez", source: "Instagram · +52 33...", value: "$2,400" },
          ]},
          { title: "Contacted", count: 2, won: false, leads: [
            { name: "Luis Garcia", source: "Instagram · +52 81...", value: "$3,100" },
            { name: "Sofia Martin", source: "WhatsApp · +52 55...", value: "$1,750" },
          ]},
          { title: "Won", count: 2, won: true, leads: [
            { name: "Diego Torres", source: "Instagram · +52 99...", value: "$5,800" },
            { name: "Elena Vega", source: "WhatsApp · +52 44...", value: "$2,200" },
          ]},
        ];

  const faqClick = (index: number) => {
    setOpenFaq((current) => (current === index ? null : index));
  };

  return (
    <div className="landing">
      {/* NAV */}
      <header className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="LeadFlow CRM">
          <span className="landing-brand-mark">
            <MessageCircle size={18} />
          </span>
          <span>LeadFlow</span>
        </a>
        <nav className="landing-nav-links" aria-label="Primary">
          <a href="#features">{t("landingNavFeatures")}</a>
          <a href="#pricing">{t("landingNavPricing")}</a>
        </nav>
        <div className="landing-nav-spacer" />
        <div className="landing-nav-cta">
          <div className="landing-lang-pill" aria-label="Language">
            <Globe size={14} />
            <button
              type="button"
              className={language === "es" ? "active" : ""}
              onClick={() => onChangeLanguage("es")}
            >
              ES
            </button>
            <button
              type="button"
              className={language === "en" ? "active" : ""}
              onClick={() => onChangeLanguage("en")}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            className="landing-btn landing-btn-ghost"
            onClick={() => onGoToLogin("login")}
          >
            {t("landingNavLogin")}
          </button>
          <button
            type="button"
            className="landing-btn landing-btn-primary"
            onClick={() => onGoToLogin("register")}
          >
            {t("landingNavCta")}
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* HERO */}
      <main id="top">
        <section className="landing-hero">
          <span className="landing-pill">
            <Sparkles size={14} />
            {t("landingHeroEyebrow")}
          </span>
          <h1>
            {language === "es" ? (
              <>
                Convierte cada <span className="accent">conversación</span> en una venta
              </>
            ) : (
              <>
                Turn every <span className="accent">conversation</span> into a sale
              </>
            )}
          </h1>
          <p>{t("landingHeroSubtitle")}</p>
          <div className="landing-hero-ctas">
            <button
              type="button"
              className="landing-btn landing-btn-primary"
              onClick={() => onGoToLogin("register")}
            >
              {t("landingHeroPrimaryCta")}
              <ArrowRight size={16} />
            </button>
            <a className="landing-btn landing-btn-secondary" href="#mockup">
              <Play size={14} />
              {t("landingHeroSecondaryCta")}
            </a>
          </div>
          <p className="landing-hero-proof">{t("landingHeroSocialProof")}</p>
          <button
            type="button"
            className="landing-hero-link"
            onClick={() => onGoToLogin("login")}
          >
            {t("landingAlreadyHaveAccount")}
          </button>
        </section>

        {/* FEATURES */}
        <section className="landing-section" id="features">
          <p className="landing-section-eyebrow">{t("landingFeaturesEyebrow")}</p>
          <h2 className="landing-section-title">{t("landingFeaturesTitle")}</h2>
          <p className="landing-section-sub">{t("landingFeaturesSubtitle")}</p>
          <div className="landing-features-grid">
            {FEATURES.map((feature) => (
              <article className="feature-card" key={feature.key}>
                <span className="feature-icon">
                  <FeatureIcon iconKey={feature.iconKey} />
                </span>
                <h3>{t(`${feature.key}Title` as TranslationKey)}</h3>
                <p>{t(`${feature.key}Desc` as TranslationKey)}</p>
              </article>
            ))}
          </div>
        </section>

        {/* MOCKUP */}
        <section className="landing-mockup" id="mockup">
          <div style={{ maxWidth: 1180, margin: "0 auto" }}>
            <p className="landing-section-eyebrow">{t("landingMockupEyebrow")}</p>
            <h2 className="landing-section-title">{t("landingMockupTitle")}</h2>
            <p className="landing-section-sub">{t("landingMockupCaption")}</p>
          </div>
          <div className="mock-window">
            <div className="mock-toolbar">
              <span className="mock-dot red" />
              <span className="mock-dot amber" />
              <span className="mock-dot green" />
              <span className="mock-toolbar-title">
                {`LeadFlow · ${t("pipeline")}`}
              </span>
            </div>
            <div className="mock-kanban">
              {mockColumns.map((col) => (
                <div className="mock-stage" key={col.title}>
                  <div className={`mock-stage-head${col.won ? " won" : ""}`}>
                    <strong>{col.title}</strong>
                    <span className="mock-stage-count">{col.count}</span>
                  </div>
                  {col.leads.map((lead) => (
                    <div className="mock-lead" key={lead.name}>
                      <strong>{lead.name}</strong>
                      <span className="mock-lead-meta">{lead.source}</span>
                      <div className="mock-lead-foot">
                        <span className="mock-value">{lead.value}</span>
                        <span className="mock-wa">
                          <MessageCircle size={12} />
                          {t("whatsapp")}
                        </span>
                      </div>
                    </div>
                  ))}
                  {!col.won && (
                    <div
                      style={{
                        alignItems: "center",
                        color: "#9aa0aa",
                        display: "flex",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        gap: 6,
                        justifyContent: "center",
                        padding: "6px 0",
                      }}
                    >
                      <Plus size={14} />
                      {language === "es" ? "Nuevo lead" : "New lead"}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section className="landing-section landing-pricing" id="pricing">
          <p className="landing-section-eyebrow">{t("landingPricingEyebrow")}</p>
          <h2 className="landing-section-title">{t("landingPricingTitle")}</h2>
          <p className="landing-section-sub">{t("landingPricingSubtitle")}</p>

          <div className="pricing-grid">
            {/* FREE */}
            <article className="pricing-card">
              <div className="pricing-head">
                <h3>{t("pricingFreeName")}</h3>
                <p>{t("pricingFreeTagline")}</p>
              </div>
              <div className="pricing-price">
                <strong>$0</strong>
                <span>{t("pricingPerMonth")}</span>
              </div>
              <div className="pricing-features">
                {[1, 2, 3, 4].map((n) => (
                  <div className="pricing-feature" key={n}>
                    <Check size={16} />
                    <span>{t(`pricingFreeFeature${n}` as TranslationKey)}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="landing-btn landing-btn-secondary pricing-cta"
                onClick={() => onGoToLogin("register")}
              >
                {t("pricingCta")}
              </button>
            </article>

            {/* PRO (featured) */}
            <article className="pricing-card featured">
              <span className="pricing-badge">{t("pricingMostPopular")}</span>
              <div className="pricing-head">
                <h3>{t("pricingProName")}</h3>
                <p>{t("pricingProTagline")}</p>
              </div>
              <div className="pricing-price">
                <strong>$19</strong>
                <span>{t("pricingPerMonth")}</span>
              </div>
              <div className="pricing-features">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div className="pricing-feature" key={n}>
                    <Check size={16} />
                    <span>{t(`pricingProFeature${n}` as TranslationKey)}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="landing-btn landing-btn-primary pricing-cta"
                onClick={() => onGoToLogin("register")}
              >
                {t("pricingCta")}
                <ArrowRight size={16} />
              </button>
            </article>

            {/* BUSINESS */}
            <article className="pricing-card">
              <div className="pricing-head">
                <h3>{t("pricingBusinessName")}</h3>
                <p>{t("pricingBusinessTagline")}</p>
              </div>
              <div className="pricing-price">
                <strong>$49</strong>
                <span>{t("pricingPerMonth")}</span>
              </div>
              <div className="pricing-features">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div className="pricing-feature" key={n}>
                    <Check size={16} />
                    <span>{t(`pricingBusinessFeature${n}` as TranslationKey)}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="landing-btn landing-btn-secondary pricing-cta"
                onClick={() => onGoToLogin("register")}
              >
                {t("pricingCta")}
              </button>
            </article>
          </div>
        </section>

        {/* FAQ */}
        <section className="landing-section">
          <p className="landing-section-eyebrow">FAQ</p>
          <h2 className="landing-section-title">{t("landingFaqTitle")}</h2>
          <div className="landing-faq-grid">
            {FAQ_KEYS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <details
                  className="faq-item"
                  key={faq.q}
                  open={isOpen}
                  onClick={(event) => event.preventDefault()}
                >
                  <summary onClick={() => faqClick(index)}>
                    <span>{t(faq.q)}</span>
                    <ChevronRight size={18} />
                  </summary>
                  <p>{t(faq.a)}</p>
                </details>
              );
            })}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <div className="landing-footer-brand-row">
              <span className="landing-brand-mark">
                <MessageCircle size={16} />
              </span>
              <span>LeadFlow</span>
            </div>
            <p className="landing-footer-tagline">{t("landingFooterTagline")}</p>
          </div>
          <div className="landing-footer-col">
            <h4>{t("landingFooterProduct")}</h4>
            <ul>
              <li><a href="#features">{t("landingNavFeatures")}</a></li>
              <li><a href="#pricing">{t("landingNavPricing")}</a></li>
              <li>
                <a
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    onGoToLogin("login");
                  }}
                >
                  {t("landingNavLogin")}
                </a>
              </li>
            </ul>
          </div>
          <div className="landing-footer-col">
            <h4>{t("landingFooterCompany")}</h4>
            <ul>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Contacto</a></li>
              <li><a href="#">Carreras</a></li>
            </ul>
          </div>
          <div className="landing-footer-col">
            <h4>{t("landingFooterLegal")}</h4>
            <ul>
              <li><a href="#">Términos</a></li>
              <li><a href="#">Privacidad</a></li>
              <li><a href="#">Cookies</a></li>
            </ul>
          </div>
        </div>
        <div className="landing-footer-bottom">
          <p className="landing-footer-copy">{t("landingFooterCopyright")}</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
