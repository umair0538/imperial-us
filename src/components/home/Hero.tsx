import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>

      <video
        autoPlay
        muted
        loop
        playsInline
        className={styles.video}
        poster="/images/hero-mobile-poster.jpg"
      >
        <source
          src="/videos/hero-mobile.mp4"
          type="video/mp4"
          media="(max-width: 768px)"
        />
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>

      {/*<div className={styles.overlay} />

      <div className={styles.content}>
        <Link 
          href="#"
          className={styles.link}
          onClick={() => scrollToCollections()}>
          DISCOVER COLLECTION
        </Link>

      </div>*/}

    </section>
  );
}