const label = (id: number) => `Row ${id}`
const markup = html`<p>Plain string</p>`
export const Row = () => vine`<p>{{ label(1) }}</p>`
