"use client";

import { motion } from "framer-motion";
import styles from "./OurStory.module.css";

export default function OurStory() {
  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.grid}>
          {/* Left Side */}
          <motion.div
            className={styles.left}
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className={styles.eyebrow}>Our Story</span>

            <h2>
              Made For Those
              <br />
              Who Stand Apart.
            </h2>
          </motion.div>

          {/* Right Side */}
          <motion.div
            className={styles.right}
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p>
              Imperial US began with a simple belief: personal style should
              never be dictated by the crowd. What you choose to wear can be a
              quiet rebellion, a way to stand apart, trust your own direction,
              and leave the ordinary behind.
            </p>

            <p>
              What began with watches now extends to belts and sunglasses, each
              carrying the same point of view: distinctive design, thoughtful
              detail, and no need to follow the crowd.
            </p>

            <p>
              The best style comes from knowing who you are, not dressing like
              everyone else. Imperial US is for those who keep raising their
              standards and refuse to settle for ordinary.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}