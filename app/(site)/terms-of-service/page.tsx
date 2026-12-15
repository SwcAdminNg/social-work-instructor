import type { Metadata } from "next";
import { TermsHero } from "@/components/terms/TermsHero";
import { TermsContent } from "@/components/terms/TermsContent";
import { JsonLd, pageJsonLd, pageMetadata } from "@/lib/site";

const title = "Terms and Conditions | Social Work Nigeria Instructors";
const description =
  "The terms that apply to the Social Work Consultancy Ltd learning platform, including refunds, acceptable use and academic integrity.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/terms-of-service" });

export default function TermsOfServicePage() {
  return (
    <>
      <JsonLd data={pageJsonLd({ path: "/terms-of-service", name: title, description, crumbs: [{ name: "Terms and Conditions", path: "/terms-of-service" }] })} />
      <TermsHero />
      <TermsContent />
    </>
  );
}
