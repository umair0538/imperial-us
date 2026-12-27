"use client";

import Link from "next/link";
import { navigation } from "@/data/navigation";
import NavItem from "./NavbarItem";
import styles from "./Navbar.module.css";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import UserMenu from "@/components/auth/UserMenu";

export default function Navbar() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const isHomeAtTop = pathname === "/" && !scrolled;
    const isTeal = !scrolled && !isHomeAtTop;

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
                        src={isTeal ? "/white-crown.png" : "/crown.png"}
                        className={isTeal ? styles.whiteLogo : styles.brownLogo}
                        alt="Imperial US crown"
                        width={68}
                        height={51}
                        priority
                    />
                </Link>

                <div className={styles.rightControls}>
                    <UserMenu />
                </div>

            </div>

            {!isHomeAtTop && (
                <div
                    className={styles.announcement}
                    role="region"
                    aria-label="Store announcements"
                >
                    <div className={styles.announcementFirstLine}>
                        <span>Free shipping throughout Pakistan</span>
                        <span className={styles.announcementSeparator} aria-hidden="true">•</span>
                        <span>Cash on Delivery</span>
                    </div>
                    <span
                        className={`${styles.announcementSeparator} ${styles.announcementDesktopOnly}`}
                        aria-hidden="true"
                    >
                        •
                    </span>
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