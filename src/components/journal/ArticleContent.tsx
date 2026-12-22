import Link from "next/link";
import type { Article } from "@/data/articles";
import styles from "./ArticleContent.module.css";

interface Props {
  article: Article;
}

export default function ArticleContent({ article }: Props) {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        {article.content.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
        ))}

        {article.relatedLinks?.length ? (
          <nav className={styles.relatedLinks} aria-label="Related shopping links">
            <h2>Explore Imperial US</h2>
            <ul>
              {article.relatedLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}