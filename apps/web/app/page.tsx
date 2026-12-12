import { AudienceSection } from "@/components/landing/audience-section";
import { FinalCallToAction, SiteFooter } from "@/components/landing/closing";
import { Faq } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { NicheMarquee } from "@/components/landing/niche-marquee";
import { OfferSpotlight } from "@/components/landing/offer-spotlight";
import { SiteHeader } from "@/components/landing/site-header";
import { WorkspaceFeatures } from "@/components/landing/workspace-features";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <NicheMarquee />
        <HowItWorks />
        <AudienceSection
          id="for-creators"
          eyebrow="02 / For creators"
          title="Know the deal before you say yes."
          body="See the brand, fee, deadline and usage rights up front. Accept the work that fits and decline what doesn’t."
          points={[
            "Review an offer before you create an account",
            "Keep the agreement, deadlines and feedback together",
            "Get paid directly and confirm when it lands",
          ]}
          cta={{ href: "/signup/creator", label: "Create a creator account" }}
          image={{
            src: "/images/creator-filming.webp",
            alt: "A creator filming a skincare demo on her phone at a kitchen table",
          }}
          imageSide="left"
        />
        <AudienceSection
          id="for-brands"
          className="bg-secondary"
          eyebrow="03 / For brands"
          title="Find creators who get your brand."
          body="Browse a curated roster by language and content format, or invite creators you already work with."
          points={[
            "Send private offers with clear terms",
            "Review submissions within the agreed revisions",
            "License the exact version you approve",
          ]}
          cta={{ href: "/signup/brand", label: "Create a brand account" }}
          image={{
            src: "/images/product-skincare.webp",
            alt: "Green skincare bottles arranged on stone plinths",
          }}
          imageSide="right"
        />
        <OfferSpotlight />
        <WorkspaceFeatures />
        <Faq />
        <FinalCallToAction />
      </main>
      <SiteFooter />
    </>
  );
}
