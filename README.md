# 👋 Portfolio

[![CI](https://github.com/ayonious/oyon-portfolio/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/ayonious/portfolio/actions/workflows/ci.yml)
[![Coverage Tests](https://github.com/ayonious/oyon-portfolio/actions/workflows/codecov.yml/badge.svg?branch=master)](https://github.com/ayonious/portfolio/actions/workflows/codecov.yml)
[![Cypress Tests](https://github.com/ayonious/oyon-portfolio/actions/workflows/cypress.yml/badge.svg?branch=master)](https://github.com/ayonious/portfolio/actions/workflows/cypress.yml)
[![codecov](https://codecov.io/gh/ayonious/portfolio/graph/badge.svg?token=vLJAmyTSkC)](https://codecov.io/gh/ayonious/oyon-portfolio)
[![Storybook](https://cdn.jsdelivr.net/gh/storybookjs/brand@main/badge/badge-storybook.svg)](https://storybook-oyon-portfolio.vercel.app/)

<img width="800" height="567" alt="Bildschirmaufnahme2026-10-29um15 02 57-ezgif com-cut" src="https://github.com/user-attachments/assets/783ac124-fb38-4800-9612-abdd08900cda" />

Welcome to my digital introduction! This personal website brings together my background, work, open-source projects, and the things I enjoy learning about.

## 🛠️ Built with

The tools behind the portfolio help keep the site easy to update, consistent to browse, and straightforward to maintain.

| Tool | Why it’s used here |
| --- | --- |
| [Next.js](https://nextjs.org/) & [React](https://react.dev/) | Reusable components keep the pages consistent, while static page generation suits the portfolio’s mostly informational content. |
| [TypeScript](https://www.typescriptlang.org/) | Checks the shape of page content and component inputs to catch mistakes before they reach the website. |
| [Tailwind CSS](https://tailwindcss.com/) | Makes responsive layouts easy to adjust and keeps spacing, typography, and colors consistent without generating styles in the browser. |
| [Jest](https://jestjs.io/) & [Testing Library](https://testing-library.com/) | Check components through the content and interactions visitors use, helping catch regressions when the site changes. |
| [Cypress](https://www.cypress.io/) | Tests visitor journeys in a browser to check that pages and interactions work together. |
| [Storybook](https://storybook.js.org/) & [Vite](https://vite.dev/) | Provide a separate component workshop for reviewing individual UI states, themes, and palettes. Vite serves and builds that workshop. |
| [Vercel](https://vercel.com/) | Hosts the portfolio and builds a preview for every pull request. |
| [Yarn](https://yarnpkg.com/) | Keeps dependency installation and development commands consistent across local work and automated builds. |
| [Simple Icons](https://simpleicons.org/) | Supplies recognizable brand and technology marks from one shared icon collection. |

## 🎨 Design inspiration

The layout and design direction are inspired by [Tania Rascia's personal website](https://www.taniarascia.com/), particularly its persistent profile navigation and scrollable content area. This project adapts those ideas for my own profile, experience, and projects.

## 🙏 Credits and acknowledgements

The navigation, interface, and sailboat assets were sourced from
[Icons For Free](https://iconsforfree.com/). Brand and technology marks are supplied
by [Simple Icons](https://simpleicons.org/), whose project is released under
[CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md).
Individual logos can still be protected by their owners' licenses, trademarks, and
brand guidelines; see the [Simple Icons disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)
and this project's [third-party notices](THIRD_PARTY_NOTICES.md).

---

## 🔧 Technical details

Setup, development, testing, and deployment notes are tucked away below. Expand a section when you need it.

<details>
<summary>Run locally</summary>

Install the project dependencies and start the Next.js development server:

```sh
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

</details>

<details>
<summary>Content management</summary>

Editable text, links, navigation labels, theme options, and structured profile
data live in `config/`. Shared copy and metadata are in
`config/siteContent.ts` (the text itself lives per language in `config/locales/`); focused content such as books, projects, skills,
certifications, and work history stays in its corresponding config file.

Files in `app/` and `components/` focus on layout, rendering, and interaction.
Repository guidance for future changes is documented in `AGENTS.md`.

</details>

<details>
<summary>Testing</summary>

```sh
yarn test
```

Use `yarn test:watch` while developing to rerun affected tests after changes.
Run `yarn test:coverage` to generate a local coverage report.
Run `yarn cypress:open` while the development server is running to use the Cypress test runner.

</details>

<details>
<summary>Production build</summary>

```sh
yarn build
yarn start
```

</details>

<details>
<summary>Component previews: Storybook and Vite</summary>

[Storybook](https://storybook.js.org/docs/get-started/frameworks/nextjs-vite) is a
workshop for developing UI components on their own. Each story renders one
component with a specific set of props or interaction state, such as an empty
list, a payment badge, or a project card with a demo link. It provides a browser
catalog, editable controls, generated documentation, and interaction checks.

[Vite](https://vite.dev/guide/) is a frontend development server and build tool.
The `@storybook/nextjs-vite` integration uses it to serve stories with fast updates
while developing and bundle them into a static website for deployment. Next.js
continues to build and serve the portfolio itself.

Run `yarn storybook` and open http://localhost:6006 to browse isolated portfolio
components. Stories reuse content from `config/`, load the site's Tailwind styles,
and serve images from `public/`. Use the toolbar to change the light/dark theme
and accent palette. Controls let you edit component props; Docs shows the generated
component documentation. Keep one `*.stories.tsx` file beside each covered
component, with named stories for its different scenarios—for example, `components/MetricBadge.stories.tsx` beside
`components/MetricBadge.tsx`.

Stories focus on simple presentational components: badges, tags, project and work cards, certifications, skill groups, book lists, and the
home introduction. `SidebarIcons` includes one labeled gallery for all icons. Examples reuse configured content and need no network or service mocks.
Navigation, theme controls, scroll behavior, and
larger project groups are outside this Storybook's scope.

Build the standalone static site with:

```sh
yarn build-storybook
```

The deployable output is `storybook-static/`. This directory is generated and
ignored by Git. It can be hosted by any static web host.

### Deploy stories on Vercel

Create a **separate Vercel project** and import this same Git repository. Set:

| Setting | Value |
| --- | --- |
| Root Directory | Repository root |
| Framework Preset | Other |
| Install Command | `yarn install --frozen-lockfile` |
| Build Command | `yarn build-storybook` |
| Output Directory | `storybook-static` |

Click **Deploy** to get a shareable Storybook URL. Future pushes to that project's
production branch rebuild the stories, and pull requests can receive preview
URLs. Configure these overrides on the new Storybook project; the portfolio's
existing Vercel project continues to use `yarn build` and the Next.js preset.

See [Storybook's Next.js/Vite guide](https://storybook.js.org/docs/get-started/frameworks/nextjs-vite)
and [Vercel's build settings](https://vercel.com/docs/builds/configure-a-build).

</details>
