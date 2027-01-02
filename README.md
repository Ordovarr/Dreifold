# Dreifold website

Static landing page for the Dreifold app. Plain HTML, CSS, and JavaScript. Host it on GitHub Pages.

## Tip page

The optional tip page is `support-the-dev.html`. Share it by its address only. It is not linked from the rest of the site unless you turn on the home-page flag.

In `config.js`:

- `AMOUNTS`: preset dollar chips. Default `[1, 5, 10, 25]`. Change the list to change the amounts.
- `KOFI_URL`: Ko-fi page opened by Continue. Default `"https://ko-fi.com/ordovarr"`.
- `KOFI_PREFILL_AMOUNT`: default `false`. Set to `true` to append `?amount=<value>` to the Ko-fi URL.
- `SHOW_TIP_LINK_ON_HOME`: default `false`. Set to `true` to show the small “Optional: support the developer” link under the home support form.
