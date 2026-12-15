export type PaymentMethod = 'qris' | 'transfer';

export const dummyPayment = {
  merchant: 'KamarKu Hotel & Retreat',
  qrisNmid: 'ID2026071500001',
  bankName: 'Bank Mandiri',
  bankAccount: '137-00-1234-5678',
  bankHolder: 'PT KamarKu Hospitality',
  note: 'Pembayaran dummy untuk pengujian alur. Tidak ada dana nyata yang diproses.',
};
