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
        src="/videos/hero.mp4"
      />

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