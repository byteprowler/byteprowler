import EditorialWords from "@/components/v3/EditorialWords";
import dynamic from "next/dynamic";
import type { GetStaticPaths, GetStaticProps } from "next";
import SEO from "@/components/seo/SEO";
import Studio from "@/components/lab/Studio";
import { experiments, type Experiment } from "@/lib/lab";
import styles from "@/styles/lab.module.css";

const loading = () => <p className={styles.loading} role="status">Preparing the experiment…</p>;
const rooms = {
  artefact: dynamic(() => import("@/components/lab/Artefact"), { loading }),
  "type-gravity": dynamic(() => import("@/components/lab/Gravity"), { loading }),
  "material-studies": dynamic(() => import("@/components/lab/Material"), { loading }),
};

export default function Room({ entry }: { entry: Experiment }) {
  const ExperimentView = rooms[entry.slug];
  return <>
    <SEO title={`${entry.name} | ByteProwler Lab`} description={entry.description} url={`/lab/${entry.slug}`} />
    <Studio entry={entry}>
      <header className={styles.roomHeader}><p className={styles.label}>{entry.medium}</p><h1 id="experiment-title" data-editorial="parts"><EditorialWords>{entry.name}</EditorialWords></h1><p>{entry.description}</p></header>
      <ExperimentView key={entry.slug} />
    </Studio>
  </>;
}

export const getStaticPaths: GetStaticPaths = () => ({
  paths: experiments.map(({ slug }) => ({ params: { slug } })), fallback: false,
});
export const getStaticProps: GetStaticProps<{ entry: Experiment }> = ({ params }) => {
  const entry = experiments.find(item => item.slug === params?.slug);
  return entry ? { props: { entry } } : { notFound: true };
};
