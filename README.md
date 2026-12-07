# Palm UI

The component gallery, documentation and playground for Palm UI, hosted at https://palmui.github.io/ (organization root, no project base path).

## Development

Requires Git, Node.js 24 and npm. Until the separate packages are published on npm, install the exact public package revisions:

```sh
npm run bootstrap
npm run dev
npm run build
npx playwright install chromium
npm test
```

The bootstrap script fetches only pinned **public** repositories, builds their npm archives, installs them into the gallery, and removes its temporary checkout. It never uses the private source repository or modifies it. The original source includes locally built Carousel, ColorPicker and DatePicker variants; their exact archives are retained temporarily in `vendor/` with MIT notices.

## Structure and migration

- `src/`: original Vue gallery, navigation, component catalog, theme controls, playground and code generation.
- `docs/components/`: all 51 component API documents; the build publishes these alongside the root application.
- `styles/`: transitional styles for components not yet extracted.
- `public/`: original replacement SVG artwork and demo assets.
- `e2e/`: production-build smoke and catalog tests for desktop/mobile.
- `scripts/bootstrap.mjs`: pinned dependency bootstrap.

Tokens and shared presentation CSS come from `@palmui/tokens` and `@palmui/styles`. Modal, Drawer and ModalProvider come from `@palmui/vue-modal`; native behavior and modal styles come from `@palmui/modal`. The modal and drawer playgrounds support both Vue and Vanilla JS, including native service rendering and matching standalone code examples. Avatar, AvatarGroup, Badge, Progress, Spinner, Button, IconButton and Breadcrumb come from `@palmui/vue-primitives`; their gallery files are import-only compatibility bridges. The shared CSS package also owns the full button motion contract. The remaining components stay in a temporary gallery-local compatibility layer until each independent package is available. The gallery is not a distributable component library and its local imports are marked as such in the playground. Do not copy migrated implementations back into the gallery.

The original hash routes are retained. The root `index.html` is the Vite entry; GitHub Actions publishes `dist/index.html` and assets at the root of the organization site. See [third-party notices](THIRD_PARTY_NOTICES.md) for asset and dependency provenance. The original third-party photographs and poster images are not republished; local illustrations replace them. External video embeds remain provider-hosted. Full visual equivalence to the original and the complete original per-component regression suite require follow-up verification.

## Deployment

GitHub Pages must use the GitHub Actions source in repository Settings → Pages. The workflow builds and tests the production site before publishing. No private checkout credentials or npm publishing token is needed.

Forms, popup and select styles now come from the independent public packages. Field, Input, InputGroup, NumberInput and CurrencyInput use `@palmui/vue-forms`, Popover/DropdownMenu/Tooltip use `@palmui/vue-popover`, and Select uses `@palmui/vue-select`. Email/phone algorithms also use `@palmui/forms`, while their remaining renderers are transitional. The gallery retains import-only bridges for existing local consumers.

Navigation, disclosure, choice and slider now use their independent packages and corresponding Vue adapters. SearchInput is supplied by `@palmui/vue-forms`. Gallery-local entry points remain import-only bridges, and the extracted styles are loaded directly from the independent packages.
