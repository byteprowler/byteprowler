import IdentityFrame from "@/components/layout/IdentityFrame";
import SEO from "@/components/seo/SEO";
import { Button } from "@/components/v3/Controls";
import { openPrivacySettings } from "@/components/layout/Privacy";
import { siteSettings } from "@/lib/content/siteSettings";
import styles from "@/styles/privacy.module.css";

export default function PrivacyPolicy() {
  return <>
    <SEO title="Privacy | ByteProwler" description="What ByteProwler collects and how to manage optional data collection." url="/privacy" />
    <IdentityFrame><article className={styles.policy}>
      <h1>Privacy.</h1>
      <p>Joshua Ogo operates ByteProwler. This page explains what the portfolio uses to work and what requires your permission.</p>
      <Button onClick={openPrivacySettings}>Privacy settings</Button>
      <h2>Storage and requests</h2>
      <p>The site stores your privacy choice on this browser for up to 180 days. The hosting service receives ordinary web requests. The public visit count can be read without creating a browser identifier.</p>
      <h2>Optional usage analytics</h2>
      <p>With permission, PostHog may receive selected page and feature events with a temporary browser identifier. Events exclude raw search, form values and query strings.</p>
      <p>With usage analytics on, the V3 homepage counts this browser once per calendar day in Lagos. A random code in local storage is replaced on the next eligible day and cleared when you withdraw. Supabase stores a daily keyed digest of that code and a separate daily digest of the network address to limit automated submissions. The counter stores no raw addresses. The next day’s request clears expired records. The running total stays public.</p>
      <h2>Optional session replay</h2>
      <p>Replay requires usage analytics and a separate choice. It may reconstruct supported interactions on the opening page. Inputs, text and element attributes are masked. Contact, search, project pages and document interactions are outside the recording scope. Console logs, request bodies and headers are excluded from recording.</p>
      <h2>Contact and external services</h2>
      <p>If you send the contact form, the details you enter are used to deliver and respond to the message. The portfolio can request public content from GitHub, AniList, Last.fm and Discord-related services. External destinations apply their own privacy policies.</p>
      <h2>Change or withdraw a choice</h2>
      <p>Use Privacy settings in the footer or above. Withdrawal stops optional collection and clears the site’s associated local identifiers. Information already transmitted may remain with the relevant service.</p>
      <h2>Privacy enquiries</h2>
      <p><a href={`mailto:${siteSettings.email}`}>Email Joshua Ogo</a> for questions or requests regarding your information.</p>
    </article></IdentityFrame>
  </>;
}
