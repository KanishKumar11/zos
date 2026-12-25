// Invoice PDF template — Zlaark branded design.
export interface InvoicePdfData {
  /** `state` is the agency's GST state (Settings). */
  agency: { name: string; address?: string; udyam?: string; gstin?: string; pan?: string; state?: string };
  /** `state` is the client's place of supply — decides IGST vs CGST + SGST. */
  client: { name: string; company?: string; gstin?: string; cin?: string; address?: string; state?: string };
  number: string;
  /** Invoice status (DRAFT / WRITTEN_OFF change the badge). */
  status?: string;
  isOverdue?: boolean;
  issueDate?: Date;
  dueDate?: Date;
  /** Client payment terms; 0 = due on receipt. */
  paymentTermsDays?: number;
  currency: string;
  lineItems: { description: string; qty: number; unitPaise: number; projectName?: string }[];
  subTotalPaise: number;
  gstPercent: number;
  gstPaise: number;
  totalPaise: number;
  paidPaise: number;
  notes?: string;
  payments?: { paidAt: Date; amountPaise: number; reference?: string; method?: string }[];
}

/** Escape user-entered text before it goes into the HTML. */
const esc = (v: string | number | undefined | null): string =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const SYMBOL: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
/** Prefix for amounts: ₹ for INR, $ / € / £, otherwise the ISO code ("AED "). */
const symbolFor = (currency: string): string => SYMBOL[currency] ?? `${esc(currency)} `;

/** Indian digit grouping for INR, international for everything else; paise shown only when present. */
const makeFmtNum = (currency: string) => (paise: number): string => {
  const v = paise / 100;
  return v.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const fmtDate = (d?: Date) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const CURRENCY_WORD: Record<string, string> = { INR: 'Rupees', USD: 'US Dollars', EUR: 'Euros', GBP: 'Pounds Sterling' };
/** Name of the 1/100 unit; currencies not listed fall back to "50/100". */
const SUBUNIT_WORD: Record<string, string> = { INR: 'Paise', USD: 'Cents', EUR: 'Cents', GBP: 'Pence' };

// Amount in words — Indian system (lakh / crore) for INR, international (million / billion) otherwise.
const amountToWords = (paise: number, currency = 'INR'): string => {
  const unit = CURRENCY_WORD[currency] ?? currency;
  const rupees = Math.floor(Math.round(paise) / 100);
  const sub = Math.round(paise) % 100;
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (n: number): string =>
    n < 20 ? (ones[n] ?? '') : (tens[Math.floor(n / 10)] ?? '') + (n % 10 ? ' ' + (ones[n % 10] ?? '') : '');
  const subWord = SUBUNIT_WORD[currency];
  const ending = sub ? ` and ${subWord ? `${two(sub)} ${subWord}` : `${sub}/100`} Only` : ' Only';
  if (rupees <= 0) return `${unit} Zero${ending}`;
  const three = (n: number): string => {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return (h ? (ones[h] ?? '') + ' Hundred' + (r ? ' ' : '') : '') + (r ? two(r) : '');
  };
  let n = rupees;
  let w = '';
  if (currency !== 'INR') {
    const billion = Math.floor(n / 1e9); n %= 1e9;
    const million = Math.floor(n / 1e6); n %= 1e6;
    const thou = Math.floor(n / 1000); n %= 1000;
    if (billion) w += three(billion) + ' Billion ';
    if (million) w += three(million) + ' Million ';
    if (thou) w += three(thou) + ' Thousand ';
    if (n) w += three(n);
    return unit + ' ' + w.trim().replace(/\s+/g, ' ') + ending;
  }
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  if (crore) w += three(crore) + ' Crore ';
  if (lakh) w += two(lakh) + ' Lakh ';
  if (thousand) w += two(thousand) + ' Thousand ';
  if (n) w += three(n);
  return unit + ' ' + w.trim().replace(/\s+/g, ' ') + ending;
};

/**
 * Zlaark logo with TM, cropped to the artwork. Same drawing as the brand kit's
 * svg/logo_white_tm.svg. TM covers the word mark while its application is pending;
 * switch to the registered symbol only once the certificate is issued.
 */
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="17.7 144 344.3 82.2" width="142" height="34" preserveAspectRatio="xMinYMid meet"><defs><g/><clipPath id="zlaark_clip"><rect x="0" width="361" y="0" height="134"/></clipPath></defs><g transform="matrix(1, 0, 0, 1, 0, 118)"><g clip-path="url(#zlaark_clip)"><g fill="#ffffff" fill-opacity="1"><g transform="translate(101.258174, 105.834575)"><g><path d="M 5.296875 -79.078125 L 20.234375 -79.078125 L 20.234375 0 L 5.296875 0 Z M 5.296875 -79.078125 "/></g></g></g><g fill="#ffffff" fill-opacity="1"><g transform="translate(125.815584, 105.834575)"><g><path d="M 61.015625 -53.65625 L 61.015625 0 L 48.140625 0 L 46.625 -5.734375 C 44.53125 -2.921875 42.023438 -1.046875 39.109375 -0.109375 C 36.191406 0.828125 33.144531 1.296875 29.96875 1.296875 C 26.144531 1.296875 22.628906 0.554688 19.421875 -0.921875 C 16.210938 -2.398438 13.414062 -4.414062 11.03125 -6.96875 C 8.65625 -9.53125 6.800781 -12.523438 5.46875 -15.953125 C 4.132812 -19.378906 3.46875 -23.039062 3.46875 -26.9375 C 3.46875 -30.832031 4.132812 -34.492188 5.46875 -37.921875 C 6.800781 -41.347656 8.65625 -44.335938 11.03125 -46.890625 C 13.414062 -49.453125 16.210938 -51.472656 19.421875 -52.953125 C 22.628906 -54.429688 26.144531 -55.171875 29.96875 -55.171875 C 33.425781 -55.171875 36.597656 -54.628906 39.484375 -53.546875 C 42.367188 -52.472656 44.75 -50.742188 46.625 -48.359375 L 48.140625 -53.65625 Z M 46.09375 -26.71875 C 46.09375 -29.53125 45.710938 -31.890625 44.953125 -33.796875 C 44.191406 -35.710938 43.179688 -37.265625 41.921875 -38.453125 C 40.660156 -39.648438 39.179688 -40.519531 37.484375 -41.0625 C 35.785156 -41.601562 33.96875 -41.875 32.03125 -41.875 C 30.082031 -41.875 28.257812 -41.472656 26.5625 -40.671875 C 24.863281 -39.878906 23.363281 -38.816406 22.0625 -37.484375 C 20.769531 -36.148438 19.757812 -34.5625 19.03125 -32.71875 C 18.3125 -30.882812 17.953125 -28.957031 17.953125 -26.9375 C 17.953125 -24.84375 18.3125 -22.894531 19.03125 -21.09375 C 19.757812 -19.289062 20.769531 -17.722656 22.0625 -16.390625 C 23.363281 -15.054688 24.863281 -13.992188 26.5625 -13.203125 C 28.257812 -12.410156 30.082031 -12.015625 32.03125 -12.015625 C 35.914062 -12.015625 39.210938 -13.21875 41.921875 -15.625 C 44.628906 -18.039062 46.019531 -21.738281 46.09375 -26.71875 Z M 46.09375 -26.71875 "/></g></g></g><g fill="#ffffff" fill-opacity="1"><g transform="translate(191.590486, 105.834575)"><g><path d="M 61.015625 -53.65625 L 61.015625 0 L 48.140625 0 L 46.625 -5.734375 C 44.53125 -2.921875 42.023438 -1.046875 39.109375 -0.109375 C 36.191406 0.828125 33.144531 1.296875 29.96875 1.296875 C 26.144531 1.296875 22.628906 0.554688 19.421875 -0.921875 C 16.210938 -2.398438 13.414062 -4.414062 11.03125 -6.96875 C 8.65625 -9.53125 6.800781 -12.523438 5.46875 -15.953125 C 4.132812 -19.378906 3.46875 -23.039062 3.46875 -26.9375 C 3.46875 -30.832031 4.132812 -34.492188 5.46875 -37.921875 C 6.800781 -41.347656 8.65625 -44.335938 11.03125 -46.890625 C 13.414062 -49.453125 16.210938 -51.472656 19.421875 -52.953125 C 22.628906 -54.429688 26.144531 -55.171875 29.96875 -55.171875 C 33.425781 -55.171875 36.597656 -54.628906 39.484375 -53.546875 C 42.367188 -52.472656 44.75 -50.742188 46.625 -48.359375 L 48.140625 -53.65625 Z M 46.09375 -26.71875 C 46.09375 -29.53125 45.710938 -31.890625 44.953125 -33.796875 C 44.191406 -35.710938 43.179688 -37.265625 41.921875 -38.453125 C 40.660156 -39.648438 39.179688 -40.519531 37.484375 -41.0625 C 35.785156 -41.601562 33.96875 -41.875 32.03125 -41.875 C 30.082031 -41.875 28.257812 -41.472656 26.5625 -40.671875 C 24.863281 -39.878906 23.363281 -38.816406 22.0625 -37.484375 C 20.769531 -36.148438 19.757812 -34.5625 19.03125 -32.71875 C 18.3125 -30.882812 17.953125 -28.957031 17.953125 -26.9375 C 17.953125 -24.84375 18.3125 -22.894531 19.03125 -21.09375 C 19.757812 -19.289062 20.769531 -17.722656 22.0625 -16.390625 C 23.363281 -15.054688 24.863281 -13.992188 26.5625 -13.203125 C 28.257812 -12.410156 30.082031 -12.015625 32.03125 -12.015625 C 35.914062 -12.015625 39.210938 -13.21875 41.921875 -15.625 C 44.628906 -18.039062 46.019531 -21.738281 46.09375 -26.71875 Z M 46.09375 -26.71875 "/></g></g></g><g fill="#ffffff" fill-opacity="1"><g transform="translate(257.365387, 105.834575)"><g><path d="M 19.578125 -46.203125 C 20.296875 -47.347656 21.125 -48.441406 22.0625 -49.484375 C 23.007812 -50.535156 24.128906 -51.472656 25.421875 -52.296875 C 26.722656 -53.128906 28.203125 -53.796875 29.859375 -54.296875 C 31.515625 -54.804688 33.390625 -55.0625 35.484375 -55.0625 C 37.929688 -55.0625 40.78125 -54.628906 44.03125 -53.765625 L 42.625 -40.46875 C 41.832031 -40.601562 41.039062 -40.78125 40.25 -41 C 39.59375 -41.144531 38.867188 -41.269531 38.078125 -41.375 C 37.285156 -41.488281 36.566406 -41.546875 35.921875 -41.546875 C 33.609375 -41.546875 31.457031 -41.21875 29.46875 -40.5625 C 27.488281 -39.914062 25.773438 -39.015625 24.328125 -37.859375 C 22.890625 -36.710938 21.738281 -35.328125 20.875 -33.703125 C 20.007812 -32.078125 19.578125 -30.328125 19.578125 -28.453125 L 19.578125 0 L 4.65625 0 L 4.65625 -53.65625 L 18.171875 -53.65625 Z M 19.578125 -46.203125 "/></g></g></g><g fill="#ffffff" fill-opacity="1"><g transform="translate(301.936538, 105.834575)"><g><path d="M 34.625 -31.375 L 57.234375 0 L 39.375 0 L 25.203125 -21.421875 L 19.90625 -15.6875 L 19.90625 0 L 4.984375 0 L 4.984375 -78.984375 L 19.90625 -78.984375 L 19.90625 -35.15625 L 37.328125 -53.65625 L 55.5 -53.65625 Z M 34.625 -31.375 "/></g></g></g><path fill="#ffffff" d="M 59.886719 54.808594 C 67.789062 46.933594 75.625 39.121094 83.609375 31.160156 C 87.292969 34.972656 90.949219 38.757812 94.546875 42.480469 C 72.667969 64.363281 50.835938 86.199219 29.113281 107.929688 C 25.417969 104.296875 21.695312 100.632812 17.769531 96.769531 C 31.722656 82.867188 45.773438 68.871094 59.886719 54.808594 Z M 59.886719 54.808594 " fill-opacity="1" fill-rule="nonzero"/><path fill="#ffffff" d="M 48.554688 95.152344 C 48.554688 94.503906 48.554688 93.984375 48.554688 93.390625 C 62.953125 93.390625 77.230469 93.390625 91.621094 93.390625 C 91.621094 98.101562 91.621094 102.835938 91.621094 107.644531 C 77.3125 107.644531 62.992188 107.644531 48.554688 107.644531 C 48.554688 103.472656 48.554688 99.378906 48.554688 95.152344 Z M 48.554688 95.152344 " fill-opacity="1" fill-rule="nonzero"/><path fill="#ffffff" d="M 21 43.222656 C 21 39.433594 21 35.777344 21 32.035156 C 35.339844 32.035156 49.578125 32.035156 63.875 32.035156 C 63.875 36.8125 63.875 41.519531 63.875 46.3125 C 49.644531 46.3125 35.414062 46.3125 21 46.3125 C 21 45.34375 21 44.347656 21 43.222656 Z M 21 43.222656 " fill-opacity="1" fill-rule="nonzero"/></g></g><path fill="#ffffff" d="M330.932 144.990 L342.931 144.990 L342.931 148.350 L338.731 148.350 L338.731 160.829 L335.131 160.829 L335.131 148.350 L330.932 148.350Z M345.331 144.990 L349.411 144.990 L353.490 153.629 L357.570 144.990 L361.650 144.990 L361.650 160.829 L358.290 160.829 L358.290 150.990 L354.690 158.909 L352.290 158.909 L348.691 150.990 L348.691 160.829 L345.331 160.829Z "/></svg>`;

/** The Z mark (brand kit svg/icon_white.svg), diagonal stroke only, set large and tone-on-tone in the header card. */
const Z_MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="78 85 220 220" width="430" height="430" style="position:absolute;right:-64px;top:-108px"><path fill="#EE5A00" d="M 198.554688 153.554688 C 220.9375 131.246094 243.132812 109.121094 265.746094 86.578125 C 276.179688 97.375 286.535156 108.089844 296.726562 118.632812 C 234.757812 180.621094 172.925781 242.464844 111.394531 304.011719 C 100.9375 293.722656 90.386719 283.34375 79.265625 272.40625 C 118.792969 233.027344 158.582031 193.386719 198.554688 153.554688 Z"/></svg>`;

/**
 * Remittance details for the "How to pay" block. Fill these in to switch the block on.
 * An empty field hides its own row; with every field empty the block is omitted
 * entirely, so a half-configured template can never print partial payment details.
 */
const PAY_TO = {
  upi: '7508670783@kotak811',
  accountName: 'Kanish Kumar',
  accountNumber: '0847279942',
  ifsc: 'KKBK0004001',
  bank: 'Kotak Mahindra Bank',
  branch: 'Amritsar — East Mohan Nagar',
};

/**
 * One orange header card over an open white sheet; everything below it is ink text
 * and hairlines, so the card stays the only loud element.
 */
const C = {
  ink: '#121215',
  body: '#2E2E33',
  muted: '#66666E',
  rule: '#C9C9CF',
  ruleSoft: '#E8E8EB',
  brand: '#F85F00',
  accent: '#D9480F',
  green: '#2F7A45',
};

/** Small caps label used for every section and field. */
const LABEL = 'font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:0.14em';
const NUM = 'font-variant-numeric:tabular-nums;white-space:nowrap';

/** Keeps a section from being split across a page break. */
const NOBREAK = 'page-break-inside:avoid;break-inside:avoid';

/** Side gutter as a share of the page, so it holds when the PDF is scaled to fit one page. */
const GUTTER = '7.8%';
/** Page edge to card. The card's own padding then puts its text on the GUTTER line (7.8 = 3.5 + 4.62% of 93). */
const CARD_INSET = '3.5%';
const CARD_PADDING = '4.62%';

/** Print options that go with this template: running footer with the invoice number and page count. */
export const invoicePdfOptions = (number: string) => ({
  fitOnePage: true,
  footerTemplate: `<div style="width:100%;padding:0 ${GUTTER} 8px;display:flex;justify-content:space-between;font-size:8.5px;color:#6F6F78;font-family:'Segoe UI',Helvetica,Arial,sans-serif">
    <span>Zlaark™ is a trademark of Zlaark</span>
    <span>${esc(number)} &nbsp;·&nbsp; <span class="pageNumber"></span> / <span class="totalPages"></span></span>
  </div>`,
});

export function renderInvoiceHtml(data: InvoicePdfData): string {
  const sym = symbolFor(data.currency);
  const fmtNum = makeFmtNum(data.currency);
  const money = (paise: number): string => `${sym}${fmtNum(paise)}`;
  const writtenOff = data.status === 'WRITTEN_OFF';
  const isDraft = data.status === 'DRAFT';
  const balance = writtenOff ? 0 : Math.max(0, data.totalPaise - data.paidPaise);
  const isPaid = !writtenOff && balance === 0 && data.totalPaise > 0;
  const isPartial = !isPaid && !writtenOff && data.paidPaise > 0;

  const status = isPaid
    ? 'Paid'
    : writtenOff
      ? 'Written off'
      : isDraft
        ? 'Draft'
        : data.isOverdue
          ? 'Overdue'
          : isPartial
            ? 'Partly paid'
            : 'Unpaid';

  // GST split: same state -> CGST + SGST (half each); different states -> IGST. Unknown -> one GST line.
  const norm = (v?: string) => (v ?? '').trim().toLowerCase();
  const bothStates = !!norm(data.agency.state) && !!norm(data.client.state);
  const intraState = bothStates && norm(data.agency.state) === norm(data.client.state);
  const halfPct = Math.round((data.gstPercent / 2) * 100) / 100;
  const cgst = Math.floor(data.gstPaise / 2);
  const gstRows: [string, number][] = !data.gstPercent
    ? []
    : !bothStates
      ? [[`GST (${data.gstPercent}%)`, data.gstPaise]]
      : intraState
        ? [
            [`CGST (${halfPct}%)`, cgst],
            [`SGST (${halfPct}%)`, data.gstPaise - cgst],
          ]
        : [[`IGST (${data.gstPercent}%)`, data.gstPaise]];

  // Due date from the invoice, else the client's payment terms.
  const dueOnReceipt =
    (!!data.dueDate && !!data.issueDate && fmtDate(data.dueDate) === fmtDate(data.issueDate)) ||
    (!data.dueDate && !data.paymentTermsDays);
  const dueText = dueOnReceipt
    ? 'On receipt'
    : data.dueDate
      ? fmtDate(data.dueDate)
      : `Within ${data.paymentTermsDays} days`;

  // ── Header facts ───────────────────────────────────────────────────────────

  const lastPayment = data.payments?.length ? data.payments[data.payments.length - 1] : undefined;
  const facts: [string, string][] = [
    ['Issued', fmtDate(data.issueDate)],
    isPaid && lastPayment ? ['Paid on', fmtDate(lastPayment.paidAt)] : ['Due', dueText],
  ];
  const factsHtml = facts
    .map(
      ([label, value]) =>
        `<div>
          <p style="font-size:11px;font-weight:500;margin-bottom:2px">${label}</p>
          <p style="font-size:13px;font-weight:600;${NUM}">${value}</p>
        </div>`,
    )
    .join('');

  // ── Parties ────────────────────────────────────────────────────────────────

  const party = (label: string, name: string, lines: (string | undefined)[]): string =>
    `<div style="flex:1;min-width:0;">
      <p style="${LABEL};color:${C.muted};margin-bottom:10px">${label}</p>
      <p style="font-size:16px;font-weight:600;color:${C.ink};line-height:1.3">${esc(name)}</p>
      ${lines
        .filter(Boolean)
        .map((l) => `<p style="font-size:11.5px;color:${C.body};margin-top:5px;line-height:1.5">${esc(l)}</p>`)
        .join('')}
    </div>`;

  // ── Line items ─────────────────────────────────────────────────────────────

  const cell = `padding:15px 0 15px 16px;border-bottom:1px solid ${C.ruleSoft};vertical-align:top`;
  const itemRow = (li: InvoicePdfData['lineItems'][number]): string =>
    `<tr style="${NOBREAK}">
      <td style="${cell};padding-left:0;color:${C.ink};line-height:1.5">${esc(li.description)}</td>
      <td style="${cell};text-align:right;color:${C.body};${NUM}">${li.qty}</td>
      <td style="${cell};text-align:right;color:${C.body};${NUM}">${money(li.unitPaise)}</td>
      <td style="${cell};text-align:right;font-weight:600;color:${C.ink};${NUM}">${money(Math.round(li.qty * li.unitPaise))}</td>
    </tr>`;

  // A header + subtotal per project, so an invoice covering several projects
  // still reads as one document with clear per-project figures.
  const groupHeaderRow = (name: string): string =>
    `<tr style="${NOBREAK};break-after:avoid"><td colspan="4" style="padding:16px 0 8px;border-bottom:1px solid ${C.ruleSoft};font-size:12px;font-weight:700;color:${C.accent}">${esc(name)}</td></tr>`;
  const groupSubtotalRow = (paise: number): string =>
    `<tr style="${NOBREAK}"><td colspan="3" style="padding:9px 0;text-align:right;font-size:11.5px;color:${C.muted};border-bottom:1px solid ${C.ruleSoft}">Subtotal</td>
      <td style="padding:9px 0;text-align:right;font-weight:600;color:${C.body};border-bottom:1px solid ${C.ruleSoft};${NUM}">${money(paise)}</td></tr>`;

  // Preserve the caller's line order; only start a new group when the project changes.
  const groups: { name?: string; items: InvoicePdfData['lineItems'] }[] = [];
  for (const li of data.lineItems) {
    const last = groups[groups.length - 1];
    if (last && last.name === li.projectName) last.items.push(li);
    else groups.push({ name: li.projectName, items: [li] });
  }
  const showGroups = new Set(data.lineItems.map((li) => li.projectName ?? '')).size > 1;
  const lineItemsHtml = showGroups
    ? groups
        .map((g) => {
          const rows = g.items.map(itemRow).join('');
          if (!g.name) return rows;
          const subtotal = g.items.reduce((s, li) => s + Math.round(li.qty * li.unitPaise), 0);
          return groupHeaderRow(g.name) + rows + (g.items.length > 1 ? groupSubtotalRow(subtotal) : '');
        })
        .join('')
    : data.lineItems.map(itemRow).join('');

  const th = (label: string, width?: number): string =>
    `<th style="padding:0 0 11px ${width ? 16 : 0}px;text-align:${width ? 'right' : 'left'};${LABEL};color:${C.muted};border-bottom:1px solid ${C.ink}${width ? `;width:${width}px` : ''}">${label}</th>`;

  // ── Totals ─────────────────────────────────────────────────────────────────

  const totalRow = (label: string, value: string, color: string = C.body): string =>
    `<div style="display:flex;justify-content:space-between;gap:20px;padding:5px 0;font-size:12.5px;color:${color}">
      <span>${label}</span><span style="font-weight:600;${NUM}">${value}</span>
    </div>`;
  // The closing figure is printed once: a separate "Total" row only appears when it differs from it.
  const totalRows = [
    ...(gstRows.length ? [totalRow('Subtotal', money(data.subTotalPaise))] : []),
    ...gstRows.map(([label, paise]) => totalRow(label, money(paise))),
    ...(isPartial
      ? [totalRow('Total', money(data.totalPaise)), totalRow('Paid', `−${money(data.paidPaise)}`, C.green)]
      : []),
  ];
  const totalsHtml =
    totalRows.join('') +
    `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:20px;${totalRows.length ? `margin-top:7px;padding-top:13px;border-top:1px solid ${C.ink};` : ''}color:${C.ink}">
      <span style="font-size:13px;font-weight:600">${isPartial ? 'Balance due' : 'Total'}</span>
      <span style="font-size:22px;font-weight:600;letter-spacing:-0.02em;${NUM}">${money(isPartial ? balance : data.totalPaise)}</span>
    </div>`;

  // ── Payments received ──────────────────────────────────────────────────────

  // Only when it adds information: several payments, or a part payment so far.
  const payments = data.payments ?? [];
  const paymentsHtml =
    payments.length > 1 || (payments.length === 1 && !isPaid)
      ? `<div style="margin-top:26px;${NOBREAK}">
          <p style="${LABEL};color:${C.muted};padding-bottom:8px;border-bottom:1px solid ${C.rule}">Payments received</p>
          ${payments
            .map(
              (p) =>
                `<div style="display:flex;justify-content:space-between;gap:20px;font-size:11.5px;padding:8px 0;border-bottom:1px solid ${C.ruleSoft}">
                  <span style="color:${C.body}">${[fmtDate(p.paidAt), esc(p.method), esc(p.reference)].filter(Boolean).join(' · ')}</span>
                  <span style="font-weight:600;color:${C.green};${NUM}">${money(p.amountPaise)}</span>
                </div>`,
            )
            .join('')}
        </div>`
      : '';

  // ── How to pay ─────────────────────────────────────────────────────────────

  const payField = (label: string, value: string): string =>
    value
      ? `<div><p style="font-size:10.5px;color:${C.muted};margin-bottom:3px">${label}</p>
          <p style="font-size:12.5px;font-weight:600;color:${C.ink};line-height:1.4;font-variant-numeric:tabular-nums">${esc(value)}</p></div>`
      : '';
  const bankFields = [
    payField('Account name', PAY_TO.accountName),
    payField('Account number', PAY_TO.accountNumber),
    payField('IFSC', PAY_TO.ifsc),
    payField('Bank', PAY_TO.bank),
    payField('Branch', PAY_TO.branch),
  ].join('');
  const payToHtml =
    balance > 0 && (PAY_TO.upi || bankFields)
      ? `<div style="padding-top:20px;border-top:1px solid ${C.ink};${NOBREAK}">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:24px;margin-bottom:18px">
            <p style="font-size:16px;font-weight:600;color:${C.ink}">How to pay</p>
            <p style="font-size:11.5px;color:${C.muted}">Please quote <span style="font-weight:600;color:${C.ink};${NUM}">${esc(data.number)}</span> with your payment</p>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px 24px">
            ${payField('UPI ID', PAY_TO.upi)}${bankFields}
          </div>
        </div>`
      : '';

  const notesHtml = data.notes
    ? `<p style="font-size:11.5px;color:${C.body};line-height:1.65;white-space:pre-line;margin-top:18px">${esc(data.notes)}</p>`
    : '';

  const heroLabel = isPaid ? 'Amount paid' : writtenOff ? 'Invoice total' : 'Amount due';
  const heroAmount = money(isPaid || writtenOff ? data.totalPaise : balance);
  // Step long figures down so they never run into the dates beside them.
  const heroSize = heroAmount.length <= 9 ? 62 : heroAmount.length <= 11 ? 52 : 42;

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Invoice ${esc(data.number)}</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  /* The header card sets its own space on page 1; continuation pages get a top margin. */
  @page { margin-top: 14mm; }
  @page :first { margin-top: 0; }
  body {
    font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;
    background: #fff;
    color: ${C.body};
    word-spacing: 0.08em; /* the font's own space is tight at small sizes */
    -webkit-font-smoothing: antialiased;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  /* Just under one printable A4 page, so the closing block sits at the foot of a short invoice. */
  .sheet { min-height: 1080px; display: flex; flex-direction: column; }
</style>
</head>
<body>
<div class="sheet">

  <!-- Header card: how much, by when, where it stands -->
  <div style="padding:28px ${CARD_INSET} 0">
    <div style="position:relative;overflow:hidden;border-radius:14px;background:${C.brand};color:${C.ink};min-height:234px;padding:30px ${CARD_PADDING} 28px;display:flex;flex-direction:column;justify-content:space-between;${NOBREAK}">
      ${Z_MARK}
      <div style="position:relative;display:flex;justify-content:space-between;align-items:flex-start">
        ${LOGO_SVG}
        <div style="text-align:right">
          <p style="font-size:11px;font-weight:500;margin-bottom:2px">Invoice</p>
          <p style="font-size:14px;font-weight:600;${NUM}">${esc(data.number)}</p>
        </div>
      </div>
      <div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:28px">
        <div>
          <p style="font-size:12px;font-weight:600;margin-bottom:2px">${heroLabel}</p>
          <p style="font-size:${heroSize}px;font-weight:400;color:#fff;line-height:1.08;letter-spacing:-0.04em;margin-left:-2px;${NUM}">${heroAmount}</p>
        </div>
        <div style="display:flex;gap:28px;align-items:flex-end;padding-bottom:9px">
          ${factsHtml}
          <span style="background:${C.ink};color:#fff;font-size:11.5px;font-weight:600;line-height:1;padding:8px 14px;border-radius:99px;white-space:nowrap">${status}</span>
        </div>
      </div>
    </div>
  </div>

  <div style="padding:38px ${GUTTER} 0">
    <div style="display:flex;gap:40px">
      ${party('Billed to', data.client.company ?? data.client.name, [
        data.client.company ? data.client.name : undefined,
        data.client.address,
        data.client.gstin ? `GSTIN: ${data.client.gstin}` : undefined,
        data.client.cin ? `CIN: ${data.client.cin}` : undefined,
      ])}
      ${party('From', data.agency.name, [
        data.agency.address,
        data.agency.udyam ? `Udyam Reg. No.: ${data.agency.udyam}` : undefined,
        data.agency.gstin ? `GSTIN: ${data.agency.gstin}` : undefined,
        data.agency.pan ? `PAN: ${data.agency.pan}` : undefined,
      ])}
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:40px">
      <thead><tr>${th('Description')}${th('Qty', 56)}${th('Rate', 110)}${th('Amount', 120)}</tr></thead>
      <tbody>${lineItemsHtml}</tbody>
    </table>

    <div style="display:flex;justify-content:space-between;gap:40px;margin-top:20px;${NOBREAK}">
      <div style="flex:1;padding-top:5px">
        <p style="font-size:11.5px;color:${C.muted};line-height:1.55">${isPartial ? 'Invoice total: ' : ''}${amountToWords(data.totalPaise, data.currency)}</p>
        ${notesHtml}
      </div>
      <div style="width:270px">${totalsHtml}</div>
    </div>

    ${paymentsHtml}
  </div>

  <!-- Closing block, at the foot of the sheet -->
  <div style="margin-top:auto;padding:36px ${GUTTER} 14px">
    ${payToHtml}
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:${payToHtml ? 26 : 0}px;padding-top:16px;border-top:1px solid ${payToHtml ? C.ruleSoft : C.ink};${NOBREAK}">
      <div>
        <p style="font-size:13px;font-weight:600;color:${C.ink}">Kanish Kumar</p>
        <p style="font-size:11px;color:${C.muted};margin-top:3px">Founder, Zlaark</p>
      </div>
      <p style="font-size:11.5px;color:${C.body}">kanish@zlaark.com &nbsp;·&nbsp; +91 88721 40807</p>
    </div>
  </div>

</div>
</body>
</html>`;
}
