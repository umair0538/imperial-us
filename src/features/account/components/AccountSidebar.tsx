"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

import {
  LayoutDashboard,
  ShoppingBag,
  User,
  MapPin,
  LogOut,
} from "lucide-react";

const menu = [
  {
    title: "Dashboard",
    href: "/account",
    icon: LayoutDashboard,
  },
  {
    title: "My Orders",
    href: "/account/orders",
    icon: ShoppingBag,
  },
  {
    title: "Profile",
    href: "/account/profile",
    icon: User,
  },
  {
    title: "Addresses",
    href: "/account/addresses",
    icon: MapPin,
  },
];

export default function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        setLogoutError("Unable to log out. Please try again.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setLogoutError("Unable to log out. Check your connection and try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <aside className="sticky top-24 h-fit rounded-xl border p-6">

      <h2 className="mb-8 font-serif text-2xl">
        My Account
      </h2>

      <nav className="space-y-2">
        <div className="flex-1">

        {menu.map((item) => {

          const Icon = item.icon;

          const active =
            pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 transition hover:[background-color:var(--gold)] ${
                active
                  ? "[background-color:var(--gold)]"
                  : ""
              }`}
            >
              <Icon size={18} />

              {item.title}
            </Link>
          );

        })}

        </div>
      </nav>

      <div className="mt-10 border-t pt-6">

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="
            flex
            w-full
            items-center
            gap-3
            rounded-lg
            px-4
            py-3
            text-red-400
            transition
            hover:bg-red-500/10
            disabled:cursor-wait
            disabled:opacity-60
          "
        >
          <LogOut size={18} />

          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>

        {logoutError && (
          <p className="mt-3 text-sm text-red-400" role="alert">
            {logoutError}
          </p>
        )}
      </div>

    </aside>
  );
}