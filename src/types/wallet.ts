export type Language = 'en' | 'ur';

export type NavTab = 'home' | 'send' | 'bills' | 'history' | 'profile';

export type AuthStage = 'splash' | 'login' | 'otp' | 'setup-pin' | 'unlock-pin' | 'authenticated';

export type TransactionCategory = 'sent' | 'received' | 'bills' | 'recharge' | 'add_money' | 'ticket' | 'zakat';

export type TransactionStatus = 'Success' | 'Pending' | 'Failed';

export type ServiceRoute =
  | 'bills-hub'
  | 'mobile-recharge'
  | 'internet-bundle'
  | 'electricity'
  | 'gas'
  | 'water'
  | 'ptcl'
  | 'school-fee'
  | 'ticket-booking'
  | 'zakat-sadqa';

export interface WalletUser {
  id: string;
  name: string;
  nameUr: string;
  mobile: string;
  cnic: string;
  email: string;
  iban: string;
  accountTitle: string;
  pin: string;
  dailyLimit: number;
  monthlyLimit: number;
  avatarInitials: string;
  tier: 'Standard' | 'Verified Gold';
  isBlocked: boolean;
}

export interface Transaction {
  id: string;
  txRef: string;
  title: string;
  titleUr: string;
  counterparty: string;
  accountOrNumber: string;
  category: TransactionCategory;
  amount: number;
  fee: number;
  status: TransactionStatus;
  dateISO: string;
  purpose?: string;
  method?: string;
}

export interface AdminManagedUser {
  id: string;
  name: string;
  mobile: string;
  cnic: string;
  balance: number;
  status: 'Active' | 'Blocked';
  joinedDate: string;
  totalTransactions: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  titleUr: string;
  message: string;
  messageUr: string;
  time: string;
  read: boolean;
  type: 'credit' | 'debit' | 'security' | 'info';
}

export interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'Submitted';
}

export interface WalletPersistedState {
  user: WalletUser;
  balance: number;
  freeTransfersUsed: number;
  transactions: Transaction[];
  adminUsers: AdminManagedUser[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
  language: Language;
  hasCompletedSetup: boolean;
}
