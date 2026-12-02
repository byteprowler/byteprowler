import SEO from "@/components/seo/SEO";
import Studio from "@/components/lab/Studio";
import styles from "@/styles/lab.module.css";

export default function Lab() {
  return <>
    <SEO title="Creative Lab | ByteProwler" description="Three functional experiments in geometry, moving type and optical materials." url="/lab" />
    <Studio><header className={styles.landing}>
      <div><p className={styles.label}>ByteProwler / Experimental studio</p><h1>Creative<br />Lab<span>.</span></h1><p>Three ways to put a browser to work as a material.</p></div>
      <svg viewBox="0 0 420 420" aria-hidden="true" className={styles.emblem}>
        <g>{Array.from({length: 25}, (_, i) => <ellipse key={i} cx="210" cy="210" rx={52 + i * 4.8} ry={150 - i * 3.5} transform={`rotate(${i * 7.5} 210 210)`} fill="none" stroke="currentColor" strokeWidth="1" />)}</g>
        <circle cx="210" cy="210" r="16" fill="currentColor" />
      </svg>
    </header></Studio>
  </>;
}
