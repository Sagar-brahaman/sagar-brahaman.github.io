# Form state ownership

The parent owns a controlled `v-model`. An update is a proposal: the parent can accept it, transform it, or keep the previous value. `Input` (including its optional mask), `Switch`, `EmailInput`, `PhoneInput` and `OtpInput` reconcile their editable DOM with that decision after Vue's render cycle. Named form values and native validity follow the settled value. Local drafts remain immediate during normal editing and IME composition.

For email and phone controls, reconciliation includes the formatted display, derived validity and hidden named input. A rejected edit cannot leave a new address or telephone number in `FormData` while the public model still contains the old value. Both plain and combined modes use the same controller. A rejected Switch update restores the native checkbox state as well as its model.

These controls share `useFormReset` with NumberInput, CurrencyInput, Select and Switch. It follows the explicit `form` prop, detaches the previous form listener, waits for all reset listeners to finish, and respects `event.preventDefault()`. The reset baseline is the initial model; a controlled parent can also reject a reset. OTP reset does not generate a completion event.

No new props are required. Existing uncontrolled/default-model behavior is retained. Native input/change notifications still describe an editing interaction; code that needs to inspect the parent's settled decision should await Vue's `nextTick()`.

Browser regression cases live in `e2e/control-ownership.spec.ts`: rejected edits, parent transformations, derived validity in both modes, changed external owners, canceled resets and reset rejection.
