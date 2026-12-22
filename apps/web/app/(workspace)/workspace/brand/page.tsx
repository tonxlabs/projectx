import type { Metadata } from "next";

import { BrandHome } from "@/components/workspace/brand-home";

export const metadata: Metadata = { title: "Brand workspace" };

export default function BrandWorkspacePage() {
  return <BrandHome />;
}
