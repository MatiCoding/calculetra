import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

const repo = 'https://github.com/MatiCoding/calculetra'

// https://vitepress.dev/reference/site-config
export default withMermaid(
  defineConfig({
    title: 'Calculetra',
    description: 'Documentation of Calculetra, a daily numbers and letters puzzle.',
    lang: 'en-US',

    // GitHub Pages serves the site from https://maticoding.github.io/calculetra/
    base: '/calculetra/',

    themeConfig: {
      nav: [
        { text: 'Play', link: 'https://calculetra.maticoding.workers.dev' },
        { text: 'Contributing', link: `${repo}/blob/main/CONTRIBUTING.md` },
      ],

      // Add new pages here, in the same order as in docs/index.md
      sidebar: [
        {
          text: 'Rules',
          items: [
            { text: 'Cifras', link: '/rules/cifras' },
            { text: 'Letras', link: '/rules/letras' },
          ],
        },
        {
          text: 'Architecture',
          items: [{ text: 'Architecture', link: '/architecture' }],
        },
        {
          text: 'Decisions',
          items: [
            { text: 'About ADRs', link: '/decisions/README' },
            { text: '0001. Use Supabase as the backend', link: '/decisions/0001-backend-supabase' },
            { text: '0002. Version the app and release every merge to main', link: '/decisions/0002-versioning-and-releases'},
            { text: '0003. Deploy to production when a release is published', link: '/decisions/0003-deploy-on-release' },
            { text: '0004. Keep the session in localStorage and reduce the risk', link: '/decisions/0004-session-storage'},
            { text: '0005. Merge into main without making a release', link: '/decisions/0005-merge-without-release'},
            { text: '0006. Delete accounts with a database function', link: '/decisions/0006-delete-account' },
            { text: '0007. One account per email, linked automatically', link: '/decisions/0007-one-account-per-email' },
            { text: '0008. Letras dictionary: a generated word list', link: '/decisions/0008-letras-dictionary' },
            { text: '0009. Send auth emails through Gmail SMTP', link: '/decisions/0009-auth-email-sender' },
            { text: '0010. Host the app on Cloudflare Workers', link: '/decisions/0010-hosting-cloudflare' },
            { text: '0011. Keep nicknames and avatars in a profiles table', link: '/decisions/0011-profiles-table' },
            { text: '0012. Save only the first result of each day', link: '/decisions/0012-first-daily-result' },
            { text: '0013. Work out the stats in the browser', link: '/decisions/0013-stats-in-the-browser' },
            { text: '0014. Rank players with a database function', link: '/decisions/0014-ranking' },
            { text: '0015. Translate the app with our own t() function', link: '/decisions/0015-translations' },
          ],
        },
      ],

      socialLinks: [{ icon: 'github', link: repo }],

      search: {
        provider: 'local',
      },
    },

    vite: {
      // Mermaid uses a CommonJS package (fastdom) that the dev server
      // cannot load as it is, so Vite pre-bundles Mermaid.
      optimizeDeps: {
        include: ['mermaid'],
      },
    },
  }),
)
