import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/layout/Footer";
import { Analytics } from "@vercel/analytics/next";
import QueryProvider from "@/providers/QueryProvider";
import { CartDrawerProvider } from "@/features/cart/context/CartDrawerContext";
import CartDrawer from "@/features/cart/components/CartDrawer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shopimperialus.com"),
  title: {
    default: "Men's Watches & Accessories in Pakistan | Imperial US",
    template: "%s | Imperial US",
  },
  description:
    "Shop men's watches, sunglasses, and leather belts in Pakistan. Discover premium accessories for personal style and thoughtful gifting.",
  icons: {
    icon: "/crown.png",
  },
  openGraph: {
    type: "website",
    siteName: "Imperial US",
    title: "Men's Watches & Accessories in Pakistan | Imperial US",
    description:
      "Shop men's watches, sunglasses, and leather belts in Pakistan. Discover premium accessories for personal style and thoughtful gifting.",
    images: [
      {
        url: "/images/collections/signature/banner.png",
        alt: "Imperial US Signature Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Men's Watches & Accessories in Pakistan | Imperial US",
    description:
      "Shop men's watches, sunglasses, and leather belts in Pakistan. Discover premium accessories for personal style and thoughtful gifting.",
    images: ["/images/collections/signature/banner.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${cormorant.variable}`}
      >
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-MZ9MVBDR"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <QueryProvider>
          <Analytics />
          <CartDrawerProvider>
            <Navbar />
            <CartDrawer />
            {children}
          </CartDrawerProvider>
          <Footer />
        </QueryProvider>
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-MZ9MVBDR');`}
        </Script>
      </body>
    </html>
  );
}