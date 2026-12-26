/**
 * Het versienummer uit package.json, door Vite ingevuld op buildtijd (zie vite.config.ts).
 * Bewust via `define` en niet via een import van package.json: dan belandt enkel dit ene
 * veld in de bundel in plaats van het volledige bestand met dependencies en scripts erin.
 */
declare const __APP_VERSION__: string

/**
 * public/data/meta.json, door Vite ingevuld op buildtijd. Voor de panelen op de statische pagina's:
 * de CSP van Schoolschrift laat niet toe dat ze het bestand zelf ophalen. De zoeker doet dat wel.
 */
declare const __DATASET_META__: import('./types').DatasetMeta
