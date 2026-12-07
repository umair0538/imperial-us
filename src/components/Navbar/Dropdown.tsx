"use client";

import Link from "next/link";
import styles from "./Navbar.module.css";

type DropdownProps = {
    items: {
        label: string;
        href: string;
    }[];
    onNavigate?: () => void;
};

export default function Dropdown({ items, onNavigate }: DropdownProps) {
    return (
        <div className={styles.dropdown}>

            {items.map((item) => (

                <Link
                    key={item.label}
                    href={item.href}
                    className={styles.dropdownItem}
                    onClick={onNavigate}
                >
                    {item.label}
                </Link>

            ))}

        </div>
    );
}