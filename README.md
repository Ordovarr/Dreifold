# Dreifold website

Static landing page for the Dreifold app. Plain HTML, CSS, and JavaScript. Host it on GitHub Pages.

## Support page

The optional support page is `support-the-dev.html`. It is linked from the home page as Support the Dev.

In `config.js`:

- `AMOUNTS`: preset dollar chips. Default `[1, 5, 10, 25]`. Change the list to change the amounts.
- `KOFI_URL`: Ko-fi page opened by Continue. Default `"https://ko-fi.com/ordovarr"`.
- `KOFI_PREFILL_AMOUNT`: default `false`. Set to `true` to append `?amount=<value>` to the Ko-fi URL.
