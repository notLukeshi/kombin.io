export type User = {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  role_code: string;
  role_name: string;
  power_level: number;
};

export type LoginResponse = {
  user: User;
};

export type Category = {
  id: number;
  code: string;
  name: string;
};

export type Product = {
  id: number;
  jan_code: string;
  category_id: number;
  category_name: string;
  name: string;
  price_yen: number;
  stock_quantity: number;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
};

export type ProductPayload = {
  jan_code: string;
  category_id: number;
  name: string;
  price_yen: number;
  stock_quantity: number;
  description?: string | null;
  image_url?: string | null;
};

export type TransactionType = "sold" | "restock" | "damaged" | "adjustment" | "return";

export type Transaction = {
  id: number;
  product_id: number;
  product_name: string;
  jan_code: string;
  staff_id: number;
  staff_name: string;
  role_name: string;
  transaction_type: TransactionType;
  quantity: number;
  transaction_date: string;
  notes: string | null;
};

export type TransactionPayload = {
  product_id: number;
  transaction_type: TransactionType;
  quantity: number;
  notes?: string | null;
};

export type Staff = {
  id: number;
  role_id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  role_name: string;
  role_code: string;
  power_level: number;
  is_active: boolean;
  transaction_count: number;
};

export type StaffPayload = {
  employee_code: string;
  first_name: string;
  last_name: string;
  password: string;
  role_id: number;
};
