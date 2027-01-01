export type InvoiceStatus = 'open' | 'late' | 'paid';
export type Language = 'en' | 'ar';
type Text = Record<Language, string>;

export interface Invoice {
  id: string;
  customer: Text;
  email: string;
  sent: string;
  due: string;
  status: InvoiceStatus;
  lines: {name: Text; amount: number}[];
}

const ROAST = {en: 'House roast, 120 kg', ar: 'قهوة محمصة، 120 كغ'};
export const INVOICES: Invoice[] = [
  {id: 'INV-2041', customer: {en: 'Kestrel Coffee', ar: 'قهوة كسترل'}, email: 'pay@kestrel.example', sent: '2026-12-27', due: '2027-01-26', status: 'open', lines: [{name: ROAST, amount: 16_200}, {name: {en: 'Cooling rack', ar: 'رف تبريد'}, amount: 2_700}]},
  {id: 'INV-2040', customer: {en: 'Port & Pine Hotel', ar: 'فندق بورت وباين'}, email: 'office@portpine.example', sent: '2026-11-23', due: '2026-12-23', status: 'late', lines: [{name: {en: 'Breakfast service', ar: 'خدمة الفطور'}, amount: 6_120.5}, {name: {en: 'Delivery', ar: 'التوصيل'}, amount: 1_200}]},
  {id: 'INV-2039', customer: {en: 'Nine Oaks Steel', ar: 'ناين أوكس للصلب'}, email: 'ap@nineoaks.example', sent: '2026-12-21', due: '2027-01-20', status: 'open', lines: [{name: {en: 'Canteen, December', ar: 'المقصف، ديسمبر'}, amount: 26_480}]},
  {id: 'INV-2038', customer: {en: 'Fern Hill Energy', ar: 'فيرن هيل للطاقة'}, email: 'billing@fernhill.example', sent: '2026-12-18', due: '2027-01-17', status: 'paid', lines: [{name: {en: 'Office coffee', ar: 'قهوة المكتب'}, amount: 4_215}]},
  {id: 'INV-2037', customer: {en: 'Fjord Bikes', ar: 'دراجات فيورد'}, email: 'hello@fjord.example', sent: '2026-12-14', due: '2027-01-13', status: 'paid', lines: [{name: {en: 'Winter event', ar: 'فعالية الشتاء'}, amount: 11_400}, {name: {en: 'Cups', ar: 'أكواب'}, amount: 1_240}]},
  {id: 'INV-2036', customer: {en: 'Marlow Print', ar: 'مطبعة مارلو'}, email: 'studio@marlow.example', sent: '2026-11-16', due: '2026-12-16', status: 'late', lines: [{name: {en: 'Meeting lunch', ar: 'غداء اجتماع'}, amount: 960}]},
  {id: 'INV-2035', customer: {en: 'Quay Logistics', ar: 'كي للخدمات اللوجستية'}, email: 'finance@quay.example', sent: '2026-12-09', due: '2027-01-08', status: 'paid', lines: [{name: {en: 'Canteen, December', ar: 'المقصف، ديسمبر'}, amount: 31_075}]},
  {id: 'INV-2034', customer: {en: 'Anemone Skincare', ar: 'أنيمون للعناية'}, email: 'team@anemone.example', sent: '2026-12-07', due: '2027-01-06', status: 'open', lines: [{name: {en: 'Launch evening', ar: 'أمسية الإطلاق'}, amount: 5_480.25}]},
  {id: 'INV-2033', customer: {en: 'Harbor Books', ar: 'مكتبة الميناء'}, email: 'shop@harbor.example', sent: '2026-12-02', due: '2027-01-01', status: 'paid', lines: [{name: {en: 'Reading night', ar: 'ليلة القراءة'}, amount: 1_860}]},
];
export const totalOf = (invoice: Invoice) => invoice.lines.reduce((sum, {amount}) => sum + amount, 0);

const EN = {
  money: 'Money', overview: 'Overview', payments: 'Payments', invoices: 'Invoices', cards: 'Cards', pages: 'Pages of Tally', newInvoice: 'New invoice',
  search: 'Search invoices', status: 'Status', all: 'All', open: 'Open', late: 'Late', paid: 'Paid', filter: 'Filter',
  customer: 'Customer', number: 'Number', due: 'Due', amount: 'Amount', sent: 'Sent', email: 'Email', items: 'Items',
  remind: 'Send reminder', reminded: 'Reminder sent', markPaid: 'Mark as paid', back: 'Back to invoices', details: 'Invoice',
  none: 'No invoices found', noneHint: 'Try another word or status.', clear: 'Clear filters',
};
export type InvoiceWords = typeof EN;
const AR: InvoiceWords = {
  money: 'المال', overview: 'نظرة عامة', payments: 'المدفوعات', invoices: 'الفواتير', cards: 'البطاقات', pages: 'صفحات Tally', newInvoice: 'فاتورة جديدة',
  search: 'ابحث في الفواتير', status: 'الحالة', all: 'الكل', open: 'مفتوحة', late: 'متأخرة', paid: 'مدفوعة', filter: 'تصفية',
  customer: 'العميل', number: 'الرقم', due: 'الاستحقاق', amount: 'المبلغ', sent: 'الإرسال', email: 'البريد', items: 'البنود',
  remind: 'إرسال تذكير', reminded: 'تم إرسال التذكير', markPaid: 'تحديد كمدفوعة', back: 'العودة إلى الفواتير', details: 'فاتورة',
  none: 'لا توجد فواتير', noneHint: 'جرّب كلمة أو حالة أخرى.', clear: 'مسح التصفية',
};
export const WORDS: Record<Language, InvoiceWords> = {en: EN, ar: AR};
export const LOCALES: Record<Language, string> = {en: 'en-GB', ar: 'ar-AE'};
