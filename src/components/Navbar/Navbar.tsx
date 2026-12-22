"use client";

import Link from "next/link";
import { navigation } from "@/data/navigation";
import NavItem from "./NavbarItem";
import styles from "./Navbar.module.css";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function Navbar() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 0);

        onScroll();
        window.addEventListener("scroll", onScroll);

        return () => window.removeEventListener("scroll", onScroll);
    }, [pathname]);

    return (
        <header
            className={`${styles.navbar} ${
                scrolled ? styles.scrolled : ""
            } ${pathname === "/" && !scrolled ? styles.homeAtTop : ""}`}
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
                        src="/no-tagline.png"
                        alt="Imperial US"
                        width={110}
                        height={70}
                        priority
                    />
                </Link>


            </div>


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
    );
}