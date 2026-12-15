import { LegalBlocks } from "@/components/legal/LegalBlocks";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { LegalSection } from "@/components/legal/LegalLayout";
import { privacyPolicy } from "@/lib/legal/privacy";
import type { LegalBlock } from "@/lib/legal/types";

// SWCL's existing safeguarding statement. It is not part of the privacy
// policy; it stays here because this is the only page that publishes it.
const safeguarding: LegalBlock[] = [
  "Social Work Consultancy Ltd is dedicated to safeguarding and promoting the welfare of all learners and beneficiaries of our training and consultancy services. We acknowledge our responsibility to prevent abuse, uphold the rights of children and vulnerable adults, and foster safe, inclusive learning environments.",
  "Our safeguarding practices include:",
  {
    list: [
      "Adhering to national child protection laws and international standards.",
      "Requiring all staff, instructors, and partners to undergo safeguarding induction.",
      "Providing clear reporting channels for concerns or disclosures.",
      "Regularly reviewing and updating safeguarding policies and protocols.",
    ],
  },
];

export function PrivacyContent() {
  return (
    <LegalDocument doc={privacyPolicy} extraSections={[{ id: "safeguarding", title: "Safeguarding Statement" }]}>
      <div className="mt-10">
        <LegalSection id="safeguarding" title="Safeguarding Statement">
          <LegalBlocks blocks={safeguarding} />
        </LegalSection>
      </div>
    </LegalDocument>
  );
}
