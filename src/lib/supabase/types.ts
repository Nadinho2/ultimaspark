export type Testimonial = {
  id: string;
  clerk_user_id: string | null;
  name: string;
  role: string | null;
  avatar_url: string | null;
  content: string;
  rating: number | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type ClientAcquisitionSource = "referral" | "cold_outreach" | "sparkleads" | "social" | "inbound";
export type ClientStatus = "active" | "completed" | "paused" | "churned";
export type JobPaymentStatus = "paid" | "part_paid" | "pending";
export type JobPaymentType = "full" | "deposit" | "balance" | "retainer";
export type IncomeStatus = "received" | "pending" | "overdue";
export type PaymentMethod = "bank_transfer" | "paystack" | "cash";
export type ExpenseCategory = "tools" | "hosting" | "api_costs" | "connectivity" | "utilities" | "freelancer_pay" | "marketing" | "misc";
export type InvoiceStatus = "draft" | "sent" | "paid";
export type CurrencyType = "NGN" | "USD";

export type Client = {
  id: string;
  name: string;
  business_type: string | null;
  country: string | null;
  whatsapp: string | null;
  email: string | null;
  acquisition_source: ClientAcquisitionSource | null;
  status: ClientStatus;
  notes: string | null;
  created_at: string;
};

export type Job = {
  id: string;
  client_id: string;
  title: string;
  description: string | null;
  stack_used: string | null;
  start_date: string | null;
  end_date: string | null;
  amount: number;
  currency: CurrencyType;
  payment_status: JobPaymentStatus;
  payment_type: JobPaymentType | null;
  created_at: string;
};

export type IncomeEntry = {
  id: string;
  client_id: string | null;
  job_id: string | null;
  date_received: string;
  amount: number;
  currency: CurrencyType;
  payment_method: PaymentMethod | null;
  payment_type: JobPaymentType | null;
  status: IncomeStatus;
  notes: string | null;
  created_at: string;
  clients?: {
    id: string;
    name: string;
  } | null;
};

export type ExpenseEntry = {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description: string | null;
  created_at: string;
};

export type InvoiceLineItem = {
  description: string;
  amount: number;
};

export type Invoice = {
  id: string;
  invoice_number: string;
  client_id: string;
  job_id: string | null;
  issue_date: string | null;
  due_date: string | null;
  line_items: InvoiceLineItem[];
  total_amount: number;
  currency: CurrencyType;
  status: InvoiceStatus;
  bank_details: string | null;
  created_at: string;
};

