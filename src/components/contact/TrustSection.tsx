"use client";

import { motion } from "framer-motion";
import {
  FaAward,
  FaShieldAlt,
  FaShippingFast,
  FaHeadset,
} from "react-icons/fa";

import styles from "./TrustSection.module.css";

const features = [
  {
    icon: <FaAward />,
    title: "Premium Craftsmanship",
    description:
      "Every Imperial US piece is selected with attention to materials, finish, and lasting style."
  },
  {
    icon: <FaShieldAlt />,
    title: "Warranty Coverage",
    description:
      "Coverage details are listed by product, so you know what to expect before you buy."
  },
  {
    icon: <FaShippingFast />,
    title: "Fast & Secure Delivery",
    description:
      "Orders are securely packaged and shipped with tracking so you can follow your delivery."
  },
  {
    icon: <FaHeadset />,
    title: "Dedicated Support",
    description:
      "Our customer care team is available to answer questions before and after your purchase."
  }
];

export default function TrustSection() {
  return (
    <section className={styles.section}>
      <div className="container">

        <div className={styles.header}>
          <span>Why Choose Imperial US</span>

          <h2>
            Confidence
            <br />
            In Every
            <br />
            Purchase.
          </h2>

          <p>
            Luxury isn&apos;t only about beautiful design.
            It&apos;s about trust, reliable service, and a thoughtful experience
            from your first visit through delivery and beyond.
          </p>
        </div>

        <div className={styles.grid}>

          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              className={styles.card}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.6,
                delay: index * 0.15,
              }}
            >
              <div className={styles.icon}>
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

            </motion.div>
          ))}

        </div>

      </div>
    </section>
  );
}