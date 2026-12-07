# Third-party notices and demo media

The original component gallery and its transitional component implementations are migrated from the Palm UI source workspace. Its private agent skills, history and internal review notes are not redistributed. The pinned Carousel, ColorPicker and DatePicker tarballs are carried over from the original workspace, with their MIT notices in `licenses/`. Their package sources are the public Shelamkoff repositories; the archives retain the existing locally built variants. No third-party photos or movie poster images are copied: local SVG artwork was created for these demos. Embedded video URLs refer to provider-hosted media, not redistributed video files. Check each upstream license when updating dependencies.

## Optional input-mask dependency

The Vue `PalmInput` optional pattern adapter uses [IMask](https://github.com/uNmAnNeR/imaskjs) 7.6.1 (MIT). Its license is retained in the npm package. OTP is an independent Vue implementation inspired by the publicly demonstrated interactions at [Wingo UI](https://wingo-ui.com/components/otp-input); no Wingo source is redistributed.

## Password strength dependencies

The Vue `PalmPasswordInput` lazy local estimator uses [zxcvbn-ts](https://github.com/zxcvbn-ts/zxcvbn): `@zxcvbn-ts/core` 4.2.0, `@zxcvbn-ts/language-common` 4.1.3, `@zxcvbn-ts/language-en` 4.1.1 and `@zxcvbn-ts/language-ru` 4.1.0. All four packages declare MIT; their full licenses remain in the installed npm packages. Dictionaries and their source attribution are distributed by those upstream packages.

## Modal component provenance

The Vue modal adapts layout/controller ideas and behavior from [Shelamkoff/blog](https://github.com/Shelamkoff/blog/tree/798e2f18cbdf4b01eb2aafd9225717e07918e59f/frontend/src/components/ui), pinned to `798e2f18cbdf4b01eb2aafd9225717e07918e59f`. Copyright (c) 2026 Componenta, MIT. The full notice is preserved in [Shelamkoff-blog-MIT-LICENSE.txt](licenses/Shelamkoff-blog-MIT-LICENSE.txt). The focus adapter uses `focus-trap` 8.2.4 (MIT), with its package license retained by npm.

The Vue Checkbox adapts the SVG path and stroke animation from [CheckBox.vue](https://github.com/Shelamkoff/blog/blob/798e2f18cbdf4b01eb2aafd9225717e07918e59f/frontend/src/components/ui/CheckBox.vue). Its MIT notice is preserved in [Shelamkoff-blog-MIT-LICENSE.txt](licenses/Shelamkoff-blog-MIT-LICENSE.txt).

The Bounce variant follows [Bounce Checkbox by alphardex](https://codepen.io/alphardex/pen/jOPpZEe) and its [aqua.css animation](https://github.com/alphardex/aqua.css/blob/master/src/checkbox.scss).

The comment subscription button adapts the control from [PostCommentsSection.vue](https://github.com/Shelamkoff/blog/blob/798e2f18cbdf4b01eb2aafd9225717e07918e59f/frontend-public/app/components/comments/PostCommentsSection.vue) and its motion from [post-page.css](https://github.com/Shelamkoff/blog/blob/798e2f18cbdf4b01eb2aafd9225717e07918e59f/frontend/src/modules/posts/pages/post-page.css). The [blog MIT notice](licenses/Shelamkoff-blog-MIT-LICENSE.txt) covers the adaptation.

## Button motion references

Button motion CSS is now supplied by [`@palmui/styles`](https://github.com/palmui/styles); upstream notices and the Colorion MIT license are retained there. The gallery no longer contains a copy of the effect rules.

The presets numbered 01–06, 13–15, 40, 58–60, and 63 follow [Colorion Animated Buttons](https://github.com/ckissi/colorion-animated-buttons) (MIT). The Phenomenon preset follows the [Phenomenon Studio](https://phenomenonstudio.com/) hero CTA. The Volt preset follows the storefront's header actions, which are based on [Codrops Sacnite](https://tympanus.net/Development/ButtonStylesInspiration/).

