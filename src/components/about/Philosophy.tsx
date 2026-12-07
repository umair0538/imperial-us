"use client";

import { motion } from "framer-motion";
import styles from "./Philosophy.module.css";

export default function Philosophy() {
  return (
    <section className={styles.section}>
      <div className="container">
        <motion.div
          className={styles.content}
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
        >
          <span className={styles.eyebrow}>
            Our Philosophy
          </span>

          <blockquote>
            Question the expected,
            <br />
            stand apart with purpose,
            <br />
            and never settle for ordinary.
          </blockquote>

          <p>
            Imperial US is a considered rebellion against the predictable.
            Our accessories are for those who express their individuality,
            trust their own direction, and set a higher standard for what
            they choose.
          </p>
        </motion.div>
      </div>
    </section>
  );
}