import { patterns } from './patterns';
import { designFamily } from './design-families';
import { referralPreviews } from './referral-previews';
const families = new Set(patterns.map((p) => designFamily(p.id))).size;
export const info = [
  {
    slug: 'about',
    modified: '2026-12-12',
    headline: 'Made for curious hands & colorful windows.',
    title: 'About Stainora',
    sections: [
      [
        'A small studio, a useful tool',
        'Stainora is an English-first stained glass design project by Abhishek Debsharma. It combines original vector patterns with local browser tools for exploring colors and creating printable references.',
      ],
      [
        'Original by design',
        `The free library contains ${patterns.length} pattern files representing ${families} independent compositions; some files are variations of a shared design. There are also ${referralPreviews.length} exclusive pattern previews, with access conditions explained on the referral pages. Existing free patterns remain free. These original, AI-assisted digital designs are published with construction notes and a pattern license; no physical fabrication approval is claimed.`,
      ],
      [
        'Clear about what we know',
        'Every pattern is digitally checked, and none has been physically tested. We publish the construction notes and validation reports so you can review a design before working with glass. We do not claim professional fabrication certification.',
      ],
      [
        'A slower kind of creativity',
        'The goal is immediate utility without registration or expensive software. Your projects remain in your browser unless you choose to download or share them.',
      ],
    ],
  },
  {
    slug: 'contact',
    modified: '2026-12-12',
    headline: 'Get in touch.',
    title: 'Contact the studio',
    sections: [
      [
        'Studio owner',
        'Stainora is operated by Abhishek Debsharma. A public support address has not yet been configured for this prelaunch build.',
      ],
      [
        'For now, start with help',
        'The help pages cover printing, project files and common editor questions. This build does not accept payments or customer orders. A verified support email must be published before any commercial launch.',
      ],
      [
        'Report an issue locally',
        'When reporting a problem to the site owner, include the pattern name, browser, device and what you expected to happen. Share a project file only if you are comfortable disclosing its colors and dimensions; it contains no account details.',
      ],
    ],
  },
  {
    slug: 'privacy-policy',
    modified: '2026-12-12',
    headline: 'Your ideas stay yours.',
    title: 'Privacy policy',
    sections: [
      [
        'Current data practices',
        'The production site is configured to use Google Analytics 4 for usage measurement. Advertising and live payments remain disabled. Optional referral participation uses a pseudonymous guest session; free browsing and ordinary downloads do not require it. Static hosting may process request metadata such as IP address, user agent and timestamp under its own terms.',
      ],
      [
        'Analytics on the production site',
        'Google Analytics can process usage information such as page views and browser or device details when measurement runs. Google processes Analytics data under its own privacy terms. Browser privacy controls or content blockers can restrict analytics requests. Deleting local project data does not delete information already processed by an analytics provider. Contact the studio with privacy questions; never send a recovery code.',
      ],
      [
        'Optional pattern emails — owner/legal review required',
        'When signup is enabled, your email address and consent record are sent to the selected email provider to confirm your subscription and deliver five existing free beginner patterns and occasional pattern emails. Stainora does not keep an email list in its application database. Short-lived anonymous rate-limit counters protect the form. Your address is never sold. Every email must include an unsubscribe link. The owner must review the selected provider, retention, consent wording and unsubscribe process before enabling this service.',
      ],
      [
        'Projects and preferences',
        'Saved projects, favorite pattern IDs and theme preferences are stored in your browser localStorage. They are not sent to our server. Clearing site data removes them. Export a project file if you need a durable backup.',
      ],
      [
        'Exports and sharing',
        'PDF, SVG and PNG files are generated locally. Shared editor links include only the public pattern ID and selected hex colors. Anyone with the link can see those settings. Clicking a social sharing link opens the selected third-party service, which applies its own privacy practices.',
      ],
      [
        'Optional referral participation',
        'If enabled, the referral program stores random principal IDs, hashed session and recovery secrets, invitations, qualifying requests, credit history and earned access. Secure HttpOnly session cookies expire after 30 days; invitations expire after seven days and action tokens after five minutes. Credit and entitlement history is retained to preserve earned access. Rate limiting uses short-lived hashed IP/time-window keys, not raw IP records; expired keys are cleaned during later requests. Expiry does not automatically erase all database history. Save your recovery code privately. Recovery rotates it and revokes older sessions. For deletion, use the referral dashboard with an active session and current recovery code entered on-site, review the affected counts and type DELETE. Five failed code attempts lock deletion for 15 minutes. Deletion removes sessions, recovery access, credits, entitlements, invitations and associated participation records. Other guests retain earned credits and qualification limits through unlinked contribution records; only an anonymous daily deletion count records the deletion itself. Local files, newsletter subscriptions and separately purchased access are not deleted. Owner/legal review of this flow and retention copy is required before deployment. Never email a recovery code.',
      ],
      [
        'Future payments',
        'Production payments are disabled. A future launch must document payment provider processing, minimal order records, retention periods, recovery and deletion procedures before accepting purchases. Test-mode order tooling is for operator testing only.',
      ],
      [
        'Your choices and contact',
        'Delete local browser data to remove saved preferences and projects. For questions about data associated with the referral program or production analytics, use the contact page. Never email a recovery code: it grants access to your rewards. Updated December 12, 2026.',
      ],
    ],
  },
  {
    slug: 'terms',
    modified: '2026-12-08',
    headline: 'A few clear ground rules.',
    title: 'Terms of use',
    sections: [
      [
        'Using this service',
        'You may browse and customize the current free patterns without an account. Browser compatibility and local storage availability vary. Keep your own project backups; this site does not promise permanent storage.',
      ],
      [
        'Digital design guidance',
        'Patterns are digital candidates. They are not physically tested or certified for construction. You are responsible for assessing fabrication feasibility, workshop safety, structural suitability and compliance with applicable rules. Seek qualified instruction where needed.',
      ],
      [
        'Ownership and permitted use',
        'Original pattern files remain the intellectual property of Stainora. The pattern license grants specified personal and small-scale handmade use. Do not redistribute digital files, impersonate the owner, abuse endpoints or use the site unlawfully.',
      ],
      [
        'Availability and legal rights',
        'This prelaunch build accepts no production payments. Future sale terms will identify products, taxes, delivery and support before purchase. Nothing in these draft terms is intended to remove rights that cannot legally be excluded.',
      ],
      [
        'Operator and review',
        'Operator: Abhishek Debsharma. Public contact details and jurisdiction-specific terms need owner legal review before commercial launch. Updated December 8, 2026.',
      ],
    ],
  },
  {
    slug: 'refund-policy',
    modified: '2026-12-12',
    headline: 'Clear expectations, from the start.',
    title: 'Refund policy',
    sections: [
      [
        'No purchases are currently available',
        'The free library remains free. Exclusive referral patterns use earned credits when the program is available; credits have no cash value. Production checkout is disabled and no paid purchase is offered.',
      ],
      [
        'Before premium products launch',
        'The owner must publish final refund terms, support contact, taxes, delivery conditions and any required consent for immediate digital delivery. Statutory consumer rights remain applicable and must be reviewed for the markets served.',
      ],
      [
        'Problems with a free download',
        'Try the help guide, confirm your paper and printer settings, and export the file again. Keep a project JSON backup. Free files have no purchase price to refund.',
      ],
      [
        'Test transactions',
        'Razorpay test-mode tooling, when privately enabled by the operator, is for simulated provider transactions only. It does not represent a real purchase or actual settlement. Updated December 8, 2026.',
      ],
    ],
  },
  {
    slug: 'license',
    modified: '2026-12-08',
    headline: 'Make something. Make it yours.',
    title: 'Pattern license',
    sections: [
      [
        'Permission granted',
        'You may download, print, recolor and resize the current free patterns for personal projects. You may sell small-scale physical handmade glass pieces you personally make using these designs. Attribution to Stainora is appreciated but not required for physical handmade pieces.',
      ],
      [
        'What is not permitted',
        'Do not resell, sublicense, redistribute or upload the digital patterns, adapted templates, SVG geometry or printable PDFs as a downloadable product. Do not claim authorship of the original layout. Mass manufacturing and on-demand digital template services require separate permission.',
      ],
      [
        'Share the source page',
        'You may share a public pattern page link and the provided branded share image to recommend a design. Use the page link instead of distributing the downloadable geometry or PDF.',
      ],
      [
        'Technical and safety limits',
        'Digital validation does not prove physical feasibility. You must assess materials, tool capability, structural support and technique. No pattern in the initial release is represented as physically tested.',
      ],
      [
        'Scope and date',
        'This license applies to the current free Stainora pattern library, version 1, published December 8, 2026. It does not override licenses for software dependencies. Future premium products must display their own applicable license before purchase.',
      ],
    ],
  },
  {
    slug: 'help',
    modified: '2026-12-08',
    headline: 'A little help at the workbench.',
    title: 'Help & printing',
    sections: [
      [
        'My PDF has more than one page',
        'That is expected when the physical pattern is larger than the printable area. Arrange tiles by row and column, match repeated lines in the overlap, trim and tape. The final page is a separate color reference.',
      ],
      [
        'My printed pattern is the wrong size',
        'Choose 100% / Actual size in your PDF viewer. Turn off Fit to page and confirm paper size. Measure the one-inch calibration square in both directions before cutting.',
      ],
      [
        'How do I keep my colors?',
        'Save project stores the current pattern settings on this device. Use Size → Export project for a portable JSON backup. Restore saved project loads the saved version for the selected pattern. A palette share link contains colors, not all project settings.',
      ],
      [
        'My project disappeared',
        'Private browsing, storage restrictions, clearing site data or switching devices can remove local saves. Import your exported project JSON as a backup. We cannot recover files that only existed in your browser.',
      ],
      [
        'How do I select or move the pattern?',
        'Tap a piece, choose a piece from the dropdown, or use Tab and Enter with a keyboard. Use the Pan button and drag to reposition, then Fit to return to the center. The Undo and Redo buttons restore color and sizing edits.',
      ],
      [
        'Can I cut straight from the template?',
        'Review the pattern notes, glass and construction method first. Thin PDF lines are shared boundaries, not technique-specific cut allowances. These designs have not been physically tested. Use qualified workshop guidance.',
      ],
    ],
  },
] as const;
