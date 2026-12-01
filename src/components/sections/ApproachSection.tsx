import { StorySeam } from "@/components/experience/StorySeam";
import { approach } from "@/content/site";
import styles from "./ApproachSection.module.css";

export function ApproachSection() {
  return (
    <section className={styles.section} id="abordagem" aria-labelledby="approach-title">
      <StorySeam tone="method" />
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.index}>Metodologia</p>
          <h2 id="approach-title">O futuro não precisa<br /> ser uma <span>caixa-preta.</span></h2>
          <p className={styles.intro}>
            Uma abordagem que começa com boas perguntas e mantém as pessoas no centro das respostas.
          </p>
        </header>
        <ol className={styles.route} data-method-route aria-label="Etapas da metodologia">
          {approach.map((item, index) => (
            <li key={item.tag} data-method-step>
              <span className={styles.node} aria-hidden="true" />
              <div data-method-copy>
                <p className={styles.step} aria-hidden="true">{String(index + 1).padStart(2, "0")}</p>
                <h3>{item.tag}</h3>
                <p className={styles.summary}>{item.title} {item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.exit} data-story-tail="contact" aria-hidden="true" />
    </section>
  );
}
