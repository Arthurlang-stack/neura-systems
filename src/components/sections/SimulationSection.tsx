import { StorySeam } from "@/components/experience/StorySeam";
import { DataSimulation } from "@/components/simulation/DataSimulation";
import styles from "@/components/simulation/NeuralLab.module.css";

export function SimulationSection() {
  return (
    <section className={styles.section} id="simulacao" aria-labelledby="simulation-title">
      <StorySeam tone="laboratory" />
      <div className={styles.shell}>
        <header className={styles.heading}>
          <div>
            <p className={styles.index}>03 / Tecnologia</p>
            <h2 id="simulation-title">Por dentro da<br /> inteligência.</h2>
          </div>
          <p className={styles.intro}>Explore como os dados se transformam em decisões.</p>
        </header>
        <DataSimulation />
      </div>
      <span className="story-tail" data-story-tail="applications" aria-hidden="true" />
    </section>
  );
}
