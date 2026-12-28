import type { Metadata } from "next";
import type { ReactNode } from "react";

import AccountSidebar from "@/features/account/components/AccountSidebar";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface Props {
  children: ReactNode;
}

export default function AccountLayout({
  children,
}: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-25">

      <div className="grid min-w-0 gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">

        <AccountSidebar />

        <main className="min-w-0">{children}</main>

      </div>

    </div>
  );
}