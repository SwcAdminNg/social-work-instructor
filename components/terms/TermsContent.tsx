import { LegalDocument } from "@/components/legal/LegalDocument";
import { termsAndConditions } from "@/lib/legal/terms";

export function TermsContent() {
  return <LegalDocument doc={termsAndConditions} />;
}
