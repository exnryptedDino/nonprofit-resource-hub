import { AnalyticsTracker } from "@/components/analytics/analytics-tracker";
import { ConsentBanner } from "@/components/analytics/consent-banner";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { buildNavigation } from "@/lib/navigation";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const navigation = buildNavigation();

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header navigation={navigation} />
      <main id="main-content">{children}</main>
      <Footer />
      <AnalyticsTracker />
      <ConsentBanner />
    </>
  );
}
