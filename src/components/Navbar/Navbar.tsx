"use client";

import Link from "next/link";
import { navigation } from "@/data/navigation";
import NavItem from "./NavbarItem";
import styles from "./Navbar.module.css";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CartButton from "@/features/cart/components/CartButton";
import UserMenu from "@/components/auth/UserMenu";

export default function Navbar() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const isHomeAtTop = pathname === "/" && !scrolled;

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 0);

        onScroll();
        window.addEventListener("scroll", onScroll);

        return () => window.removeEventListener("scroll", onScroll);
    }, [pathname]);

    return (
        <>
        <header
            className={`${styles.navbar} ${
                scrolled ? styles.scrolled : ""
            } ${isHomeAtTop ? styles.homeAtTop : ""}`}
        >
            <div className={styles.container}>

                {/* LEFT */}
                <div className={styles.leftControls}>

                    <button
                        type="button"
                        className={styles.menuButton}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        <span
                            className={`${styles.menuLine} ${
                                menuOpen ? styles.menuLineTopOpen : ""
                            }`}
                        />

                        <span
                            className={`${styles.menuLine} ${
                                menuOpen ? styles.menuLineBottomOpen : ""
                            }`}
                        />
                    </button>

                </div>


                {/* CENTER LOGO */}
                <Link
                    href="/"
                    className={styles.logo}
                    onClick={() => setMenuOpen(false)}
                >
                    <Image
                        src="/crown.png"
                        alt="Imperial US crown"
                        width={68}
                        height={51}
                        priority
                    />
                </Link>

                <div className={styles.rightControls}>
                    <CartButton />
                    <UserMenu />
                </div>

            </div>

            {!isHomeAtTop && (
                <div
                    className={styles.announcement}
                    role="region"
                    aria-label="Store announcements"
                >
                    <span>Free shipping throughout Pakistan</span>
                    <span className={styles.announcementSeparator} aria-hidden="true">•</span>
                    <span>Cash on Delivery</span>
                    <span className={styles.announcementSeparator} aria-hidden="true">•</span>
                    <span>Launch discount: 50% flat</span>
                </div>
            )}

            {/* FULL MENU */}
            <div
                className={`${styles.fullMenu} ${
                    menuOpen ? styles.fullMenuOpen : ""
                }`}
            >

                <nav className={styles.menuContent}>

                    {navigation.map((item) => (
                        <NavItem
                            key={item.label}
                            item={item}
                            onNavigate={() => setMenuOpen(false)}
                        />
                    ))}

                </nav>

            </div>

        </header>
        {pathname !== "/" && (
            <div className={styles.announcementSpacer} aria-hidden="true" />
        )}
        </>
    );
}