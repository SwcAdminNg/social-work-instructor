import { LegalHero } from "@/components/legal/LegalLayout";
import { privacyPolicy } from "@/lib/legal/privacy";

export function PrivacyHero() {
  return (
    <LegalHero
      id="privacy-heading"
      title="Privacy Policy"
      lead="What personal data we collect through our websites, why we collect it, how we protect it and the rights you have."
      updated={privacyPolicy.updated}
    />
  );
}
