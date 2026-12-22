import ContactHero from "@/components/contact/ContactHero";
import ContactForm from "@/components/contact/ContactForm";
import { createPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = createPageMetadata({
  title: "Contact",
  description:
    "Get in touch with Imperial US. Whether you have questions about our collections, orders, or warranty, we're here to help.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main>

      <ContactHero />

      <ContactForm />

    </main>
  );
}