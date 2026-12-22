import Image from "next/image";
import styles from "./CollectionHero.module.css";

interface Props {
  imageSrc: string;
  alt: string;
}

export default function CollectionHero({
  imageSrc,
  alt,
}: Props) {
  return (
    <section className={styles.hero}>
      <Image
        src={imageSrc}
        alt={alt}
        fill
        preload
        sizes="100vw"
        className={styles.image}
      />
    </section>
  );
}