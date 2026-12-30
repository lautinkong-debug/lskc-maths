import Arena from "./Arena";
import styles from "./tug.module.css";

/** The library card picture: two creatures mid-tug. */
export default function TugPreview({ className }: { className?: string }) {
  return (
    <div className={`${styles.arena} ${styles.preview} ${className ?? ""}`}>
      <Arena
        left={{ id: "primo", pose: "hold", mood: "pull", pulls: 0, jolts: 0 }}
        right={{ id: "ripple", pose: "hold", mood: "idle", pulls: 0, jolts: 0 }}
        pos={-1}
        lead={3}
        viewBox="170 -10 660 371"
        className={styles.arenaArt}
      />
    </div>
  );
}
