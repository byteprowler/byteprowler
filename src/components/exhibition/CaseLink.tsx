import Link from "next/link";
import { useRouter } from "next/router";
import type { ReactNode } from "react";
import type { Project } from "../../lib/content/projects";
import { projectHref, projectImage } from "./catalogue";

export default function CaseLink({ project, children, className, label }: {
  project: Project;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const href = projectHref(project);
  return (
    <Link href={href} prefetch={false} className={className}
      aria-label={label ?? `View ${project.title} case study`} data-route-focus={`project-${project.slug}`}
      onNavigate={(event) => {
        if (!projectImage(project) || !document.startViewTransition
          || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!document.querySelector(`[data-shared-project="${CSS.escape(project.slug)}"]`)) return;
        event.preventDefault();
        const root = document.documentElement;
        root.setAttribute("data-project-transition", "");
        try {
          const transition = document.startViewTransition(async () => { await router.push(href); });
          void Promise.allSettled([transition.ready, transition.updateCallbackDone, transition.finished])
            .then(() => root.removeAttribute("data-project-transition"));
        } catch {
          root.removeAttribute("data-project-transition");
          void router.push(href);
        }
      }}>
      {children}
    </Link>
  );
}
