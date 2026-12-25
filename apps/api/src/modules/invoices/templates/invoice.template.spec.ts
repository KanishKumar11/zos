import { invoicePdfOptions, renderInvoiceHtml, type InvoicePdfData } from './invoice.template';

const base: InvoicePdfData = {
  agency: { name: 'Zlaark', udyam: 'UDYAM-PB-01-0139055' },
  client: { name: 'Client <script>alert(1)</script>' },
  number: 'INV-1',
  status: 'SENT',
  issueDate: new Date('2026-12-25'),
  dueDate: new Date('2027-01-08'),
  currency: 'INR',
  lineItems: [{ description: 'Design <b>x</b>', qty: 1, unitPaise: 8300000 }],
  subTotalPaise: 8300000,
  gstPercent: 0,
  gstPaise: 0,
  totalPaise: 8300000,
  paidPaise: 0,
};

describe('renderInvoiceHtml', () => {
  it('prints the Udyam number and the trademark line, and hides an empty Udyam number', () => {
    const html = renderInvoiceHtml(base);
    expect(html).toContain('Udyam Reg. No.: UDYAM-PB-01-0139055');
    expect(invoicePdfOptions('INV-1').footerTemplate).toContain('Zlaark™ is a trademark of Zlaark');
    expect(html).not.toContain('GST (');
    expect(renderInvoiceHtml({ ...base, agency: { name: 'Zlaark' } })).not.toContain('Udyam');
  });

  it('escapes user-entered text', () => {
    const html = renderInvoiceHtml(base);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<b>x</b>');
  });

  it('asks for the balance, not the total, on a part-paid invoice', () => {
    const html = renderInvoiceHtml({ ...base, paidPaise: 3000000 });
    expect(html).toContain('Balance due');
    expect(html.match(/₹53,000/g)).toHaveLength(2); // headline + closing figure
  });

  it('writes the same amount in words as in figures, paise included', () => {
    const words = (totalPaise: number, currency = 'INR') => renderInvoiceHtml({ ...base, totalPaise, currency });
    expect(words(8300000)).toContain('Rupees Eighty Three Thousand Only');
    expect(words(1234567850)).toContain('Six Hundred Seventy Eight and Fifty Paise Only');
    expect(words(250005, 'USD')).toContain('US Dollars Two Thousand Five Hundred and Five Cents Only');
    expect(words(100050, 'AED')).toContain('AED One Thousand and 50/100 Only');
    expect(words(50)).toContain('Rupees Zero and Fifty Paise Only');
  });

  it('drops the payment details once paid or written off', () => {
    expect(renderInvoiceHtml(base)).toContain('How to pay');
    expect(renderInvoiceHtml({ ...base, paidPaise: base.totalPaise })).not.toContain('How to pay');
    expect(renderInvoiceHtml({ ...base, status: 'WRITTEN_OFF' })).not.toContain('How to pay');
  });
});
