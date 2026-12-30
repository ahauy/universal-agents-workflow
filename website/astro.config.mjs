import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';

const basePath = process.env.BASE_PATH || '/';
const siteUrl = process.env.SITE_URL || 'https://ahauy.github.io';

export default defineConfig({
  site: siteUrl,
  base: basePath,
  integrations: [
    starlight({
      title: 'UAW',
      description:
        'Universal Agents Workflow — Polyglot multi-agent workflow & agentskills.io framework from Phase 0 to production.',
      favicon: '/favicon.svg',
      logo: {
        src: './public/favicon.svg',
        replacesTitle: false,
      },
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'English',
          lang: 'en',
        },
        vi: {
          label: 'Tiếng Việt',
          lang: 'vi',
        },
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/ahauy/universal-agents-workflow',
        },
      ],
      editLink: {
        baseUrl:
          'https://github.com/ahauy/universal-agents-workflow/edit/main/website/',
      },
      customCss: ['./src/styles/custom.css'],
      head: [
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: true,
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@500;600;700&family=Inter:wght@400;500;600&display=swap',
          },
        },
        {
          tag: 'script',
          content: `(() => {
            try {
              const saved = localStorage.getItem('starlight-theme');
              if (!saved) {
                localStorage.setItem('starlight-theme', 'light');
                document.documentElement.dataset.theme = 'light';
              }
            } catch {}
          })();`,
        },
      ],
      sidebar: [
        {
          label: 'Getting Started',
          translations: { vi: 'Bắt Đầu' },
          items: [
            {
              label: 'Quickstart (1-Line Install)',
              translations: { vi: 'Cài đặt nhanh (1 dòng lệnh)' },
              slug: 'getting-started/quickstart',
            },
            {
              label: '4 Git Tracking Modes',
              translations: { vi: '4 Chế độ Git an toàn' },
              slug: 'getting-started/git-modes',
            },
            {
              label: 'Multi-AI Hub & Spoke',
              translations: { vi: 'Tương thích đa AI Editor' },
              slug: 'getting-started/multi-ai-sync',
            },
          ],
        },
        {
          label: 'Core Lifecycle',
          translations: { vi: 'Vòng Đời Cốt Lõi' },
          items: [
            {
              label: 'Two-Plane Architecture',
              translations: { vi: 'Kiến trúc Hai Mặt Phẳng' },
              slug: 'lifecycle/two-plane-architecture',
            },
            {
              label: 'Fast vs Full Lanes (T1–T7)',
              translations: { vi: 'Hai làn Fast / Full & T1–T7' },
              slug: 'lifecycle/lanes-and-gates',
            },
            {
              label: 'Phase 0 Gate 0 & Backlog',
              translations: { vi: 'Hồ sơ gốc Gate 0 & Backlog 2D' },
              slug: 'lifecycle/phase0-and-backlog',
            },
            {
              label: 'Production Lifecycle',
              translations: { vi: 'Vòng đời phát hành Production' },
              slug: 'lifecycle/production-lifecycle',
            },
          ],
        },
        {
          label: 'Reference',
          translations: { vi: 'Tra Cứu Kỹ Thuật' },
          items: [
            {
              label: '26 Skills & Slash Commands',
              translations: { vi: '26 Kỹ năng & Bảng lệnh Slash' },
              slug: 'reference/skills-and-commands',
            },
            {
              label: 'Guardrail Hooks & /resume',
              translations: { vi: 'Khóa bảo vệ Hooks & /resume' },
              slug: 'reference/guardrails-and-resume',
            },
            {
              label: '3-Way Hash Updates & Layout',
              translations: { vi: 'Cập nhật 3-Way Hash & Cấu trúc' },
              slug: 'reference/updates-and-layout',
            },
          ],
        },
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
