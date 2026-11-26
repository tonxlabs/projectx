export default function Home() {
  return (
    <main>
      <h1>
        <picture>
          <source srcSet="/brand/byfolk-logo-reversed.svg" media="(prefers-color-scheme: dark)" />
          <img src="/brand/byfolk-logo.svg" alt="Byfolk" width={346} height={120} />
        </picture>
      </h1>
    </main>
  );
}
