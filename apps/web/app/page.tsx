import Image from "next/image";

import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="relative grid min-h-svh place-items-center p-6">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <h1>
        <Image
          src="/brand/byfolk-logo.svg"
          alt="Byfolk"
          width={346}
          height={120}
          priority
          className="dark:hidden"
        />
        <Image
          src="/brand/byfolk-logo-reversed.svg"
          alt="Byfolk"
          width={346}
          height={120}
          priority
          className="hidden dark:block"
        />
      </h1>
    </main>
  );
}
