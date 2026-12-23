import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site-chrome";
import { Home } from "@/components/home";
import { homeHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => homeHead("Black Hills Craft Beer | Spearfish Brewing Company, Spearfish SD"),
  component: () => (
    <Layout>
      <Home />
    </Layout>
  ),
});
