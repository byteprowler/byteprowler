import { useEditorialReveals } from "@/lib/useEditorialReveals";
import { useState } from "react";
import type { AppProps } from "next/app";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import RouteFocus from "@/components/layout/RouteFocus";
import Colophon from "@/components/layout/Colophon";
import Privacy from "@/components/layout/Privacy";
import "../styles/globals.css";
import "../styles/editorial-motion.css";
import "../styles/control-tokens.css";

export default function App({ Component, pageProps, router }: AppProps) {
  useEditorialReveals(router.asPath.split(/[?#]/, 1)[0]);
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
  }));

  return <QueryClientProvider client={queryClient}>
    <RouteFocus router={router} />
    <Privacy router={router} />
    <Component {...pageProps} />
    <Colophon />
  </QueryClientProvider>;
}
