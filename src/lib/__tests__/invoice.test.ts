import { invoiceDetails } from '../pdfGenerator';
jest.mock('jspdf', () => jest.fn());
jest.mock('jspdf-autotable', () => jest.fn());

const paid = { id: 'test', createdAt: { toDate: () => new Date() }, status: 'paid', amount: 20 };
test.each(['Purchase', 'Credit Purchase', 'credit_purchase'])('invoice recognizes %s', type => {
  expect(invoiceDetails({ ...paid, type }).credits).toBe(200);
  expect(invoiceDetails({ ...paid, type, amount: 50 }).credits).toBe(500);
  expect(invoiceDetails({ ...paid, type, creditsPurchased: 203 }).credits).toBe(203);
});
test('marketplace invoices never describe generation credits', () => {
  expect(invoiceDetails({ ...paid, type: 'marketplace_purchase' }).credits).toBeNull();
});
