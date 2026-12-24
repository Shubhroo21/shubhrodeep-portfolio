import { portfolio } from "@/data/portfolio";
import { PortfolioApp } from "@/components/PortfolioApp";

export default function HomePage() {
  return <PortfolioApp data={portfolio} />;
}
