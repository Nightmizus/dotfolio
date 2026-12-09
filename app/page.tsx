import DotBackground from "./dot-background";
import portrait from "./portrait.generated.json";
import { siteConfig } from "./site.config";

export default function Home() {
  return (
    <main className="homepage" id="content">
      <DotBackground src={portrait.src} maskSrc={portrait.maskSrc} />
      <header className="introduction" aria-labelledby="intro-title">
        <div className="introduction-copy">
          <h1 id="intro-title">{siteConfig.name}</h1>
          <p className="introduction-roles">{siteConfig.roles}</p>
        </div>
        <div className="introduction-space" aria-hidden="true" />
      </header>
    </main>
  );
}
