import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/layout/Footer";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import QueryProvider from "@/providers/QueryProvider";
import { CartDrawerProvider } from "@/features/cart/context/CartDrawerContext";
import CartDrawer from "@/features/cart/components/CartDrawer";
import MetaPixelPageView from "@/components/analytics/MetaPixelPageView";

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
            src="https://www.googletagmanager.com/ns.html?id=GTM-PBKJFJ39"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- Meta Pixel requires a plain image for its no-JavaScript fallback. */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=937822549358781&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <MetaPixelPageView />
        <QueryProvider>
          <Analytics />
          <SpeedInsights />
          <CartDrawerProvider>
            <Navbar />
            <CartDrawer />
            {children}
          </CartDrawerProvider>
          <Footer />
        </QueryProvider>
        <Script id="google-tag-manager-init" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
              'gtm.start': new Date().getTime(),
              event: 'gtm.js'
            });`}
        </Script>
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PBKJFJ39"
          strategy="lazyOnload"
        />
        <Script id="meta-pixel-init" strategy="beforeInteractive">
          {`!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '937822549358781');
            fbq('track', 'PageView');`}
        </Script>
        <Script
          id="meta-pixel"
          src="https://connect.facebook.net/en_US/fbevents.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}