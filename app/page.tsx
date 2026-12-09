import { Fragment } from "react";
import DotBackground from "./dot-background";
import portrait from "./portrait.generated.json";
import { siteConfig, type TextLink } from "./site.config";

function LinkList({ items }: { items: TextLink[] }) {
  return (
    <ul className="text-list">
      {items.map((item) => (
        <li key={item.name}>
          <a href={item.href}>{item.name}</a>
          <p>{item.description}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const { contact, friends, footer } = siteConfig;

  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <main className="homepage" id="content">
        <DotBackground src={portrait.src} maskSrc={portrait.maskSrc} />
        <header className="introduction" aria-labelledby="intro-title">
          <div className="introduction-copy">
            <h1 id="intro-title">{siteConfig.name}</h1>
            <p className="introduction-roles">{siteConfig.roles}</p>
            <a className="scroll-prompt" href="#more">
              {siteConfig.scrollPrompt} <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="introduction-space" aria-hidden="true" />
        </header>

        <div className="homepage-content" id="more">
          <div className="directory">
            {siteConfig.websites.length > 0 && (
              <section id="websites" aria-labelledby="websites-title">
                <h2 id="websites-title">{siteConfig.websitesTitle}</h2>
                <LinkList items={siteConfig.websites} />
              </section>
            )}

            {siteConfig.projects.length > 0 && (
              <section id="repositories" aria-labelledby="projects-title">
                <h2 id="projects-title">{siteConfig.projectsTitle}</h2>
                <LinkList items={siteConfig.projects} />
              </section>
            )}
          </div>

          <section className="connect" aria-labelledby="connect-title">
            <h2 id="connect-title">{contact.title}</h2>
            {contact.email && (
              <p>
                Email me at <a href={`mailto:${contact.email}`}>{contact.email}</a>.
              </p>
            )}
            {contact.socials.length > 0 && (
              <p className="social-links">
                Find me on{" "}
                {contact.socials.map((social, index) => (
                  <Fragment key={social.label}>
                    {index > 0 && (index === contact.socials.length - 1 ? " or " : ", ")}
                    <a href={social.href}>{social.label}</a>
                  </Fragment>
                ))}
                .
              </p>
            )}
          </section>

          <footer className="homepage-footer">
            {friends.length > 0 && (
              <section className="footer-friends" id="friends" aria-labelledby="friends-title">
                <h2 id="friends-title">{siteConfig.friendsTitle}</h2>
                <ul>
                  {friends.map((friend) => (
                    <li key={friend.name}>
                      <a href={friend.href}>{friend.name}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="footer-meta">
              <span>{footer.copyright}</span>
              <a href={footer.sourceHref}>{footer.sourceLabel}</a>
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
