
import { Json } from '@/integrations/supabase/types';

export interface EarningRecord {
  id: string;
  user_id: string;
  course_id: string;
  amount: number;
  purchased_at: string;
  payment_status: string | null;
  payment_method: string | null;
  receipt_url: string | null;
  transaction_id: string | null;
  currency: string | null;
  metadata: Json | null;
  refund_date: string | null;
  refund_status: string | null;
  user_name?: string;
  courses: {
    title: string;
    tags: string[] | null;
  };
  profiles?: {
    full_name: string | null;
  } | null | any; // Added 'any' to handle error cases
}

// Adding this type for backward compatibility with existing code
export interface Earning {
  id: string;
  name: string;
  amount: number;
  date: string;
  description: string;
  status: string;
}
