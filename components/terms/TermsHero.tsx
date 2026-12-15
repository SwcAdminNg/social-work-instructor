import { LegalHero } from "@/components/legal/LegalLayout";
import { termsAndConditions } from "@/lib/legal/terms";

export function TermsHero() {
  return (
    <LegalHero
      id="terms-heading"
      title="Terms and Conditions"
      lead="The terms that apply on the Social Work Consultancy Ltd learning platform. Instructors are engaged under a separate written agreement with SWCL."
      updated={termsAndConditions.updated}
    />
  );
}
