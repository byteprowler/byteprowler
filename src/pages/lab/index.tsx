import SEO from "@/components/seo/SEO";
import Studio from "@/components/lab/Studio";
import OrbitalEmblem from "@/components/lab/OrbitalEmblem";
import styles from "@/styles/lab.module.css";

export default function Lab() {
  return <>
    <SEO title="Creative Lab | ByteProwler" description="Three functional experiments in geometry, moving type and optical materials." url="/lab" />
    <Studio><header className={styles.landing}>
      <div><p className={styles.label}>ByteProwler / Experimental studio</p><h1 id="lab-title" data-editorial="parts"><span data-line=""><span data-word="">Creative</span></span><br /><span data-line=""><span data-word="">Lab<span aria-hidden="true">.</span></span></span></h1><p>Three ways to put a browser to work as a material.</p></div>
      <OrbitalEmblem />
    </header></Studio>
  </>;
}
