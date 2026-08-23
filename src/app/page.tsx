import { Suspense } from "react";
import { WorldHome } from "@/components/world/WorldHome";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <WorldHome />
    </Suspense>
  );
}
