"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import styles from "./ClosingCTA.module.css";

export default function ClosingCTA() {
  return (
    <section className={styles.section}>
      <div className="container">

        <motion.div
          className={styles.content}
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className={styles.eyebrow}>
            For Those Who Stand Apart
          </span>

          <h2>
            Make Your
            <br />
            Mark.
          </h2>

          <p>
            Choose your own direction. Question what is expected. Refuse to
            settle for ordinary. Imperial US is for those who make every choice
            their own.
          </p>

          <div className={styles.actions}>

            <Link href="/" className={styles.primaryButton}>
              Discover the Collection
            </Link>

            <Link href="/contact" className={styles.secondaryButton}>
              Contact Us
            </Link>

          </div>

        </motion.div>

      </div>
    </section>
  );
}