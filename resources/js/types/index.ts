export interface Business {
    id: string;
    name: string;
    type: string;
    address?: string;
    state?: string;
    phone?: string;
    email?: string;
    logo?: string;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: 'manager' | 'cashier';
    avatar?: string;
    phone?: string;
    business_id: string;
    business?: Business;
}

export interface PlanFeatures {
    customer_records: boolean;
    multiple_staff: boolean;
    pnl_reports: boolean;
    supplier_management: boolean;
    debt_tracking: boolean;
    priority_support: boolean;
    multi_branch: boolean;
    advanced_analytics: boolean;
    api_access: boolean;
    account_manager: boolean;
    [key: string]: boolean;
}

export interface PlanLimits {
    staff: number;
    branches: number;
    pnl_per_week: number;
}

export interface Plan {
    name: string;
    description: string;
    price: number;
    annualPrice: number;
    accent: string;
    gradient: string;
    limits: PlanLimits;
    features: PlanFeatures;
    perks: string[];
    highlight: boolean;
}

export interface Subscription {
    plan: 'free' | 'growth' | 'pro';
    since?: string;
    status: 'active' | 'expired' | 'cancelled';
    features: PlanFeatures;
    limits: PlanLimits;
}

export interface Product {
    id: string;
    business_id: string;
    name: string;
    unit: string;
    cost_price: number;
    selling_price: number;
    quantity: number;
    low_stock_threshold: number;
    emoji?: string;
    barcode?: string;
    sub_unit?: { id: string; name: string; ratio: number; selling_price: number }[];
    updated_at: string;
    deleted_at?: string | null;
}

export interface SaleItem {
    id?: string;
    product_id?: string | null;
    product_name: string;
    name?: string; // alias
    qty: number;
    sell_unit: string;
    stock_unit: string;
    deducts_qty: number;
    selling_price: number;
    cost_price: number;
}

export interface Sale {
    id: string;
    business_id: string;
    user_id?: string;
    customer_id?: string | null;
    customer_name?: string | null;
    customer?: Customer | null;
    total_amount: number;
    amount_paid: number;
    amount_owed: number;
    payment_method: string;
    pay_mode: 'full' | 'partial' | 'credit';
    settled: boolean;
    note?: string;
    transacted_at: string;
    items: SaleItem[];
}

export interface CreditSale {
    id: string;
    sale_id: string;
    amount: number;
    paid: number;
    owed: number;
    settled: boolean;
    pay_mode?: string;
    sale_date: string;
}

export interface Customer {
    id: string;
    business_id: string;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    avatar?: string;
    total_purchases: number;
    debt_amount: number;
    last_seen?: string;
    credit_sales?: CreditSale[];
    updated_at: string;
}

export interface Supplier {
    id: string;
    business_id: string;
    name: string;
    contact?: string;
    category?: string;
    outstanding: number;
    last_delivery?: string;
}

export interface StaffProfile {
    id: string;
    business_id: string;
    user_id?: string;
    name: string;
    role: string;
    phone?: string;
    active: boolean;
}

export interface Branch {
    id: string;
    business_id: string;
    name: string;
    address?: string;
    active: boolean;
}

export interface CartItem {
    itemId: string;
    name: string;
    qty: number;
    sellUnit: string;
    stockUnit: string;
    /**
     * Per-unit stock deduction multiplier sent to the backend.
     * - Main unit: 1      (selling 1 carton deducts 1 carton)
     * - Sub-unit:  1/ratio (selling 1 piece where ratio=12 deducts 1/12 carton)
     * Backend formula: stock deducted = qty × deductsQty
     */
    deductsQty: number;
    sellingPrice: number;
    costPrice: number;
    emoji?: string;
    subUnit?: { id: string; name: string; ratio: number; selling_price: number }[];
}

export interface BreadcrumbItem {
    title: string;
    href?: string;
}

// ── Chisel scaffold types ──────────────────────────────────────────────────────

// Re-export Chisel's User + Auth so scaffold components can import from '@/types'
export type { User, Auth } from '@/types/auth';

/** Layout variant for app-content / app-shell. */
export type AppVariant = 'header' | 'sidebar';

/** Nav item shape expected by app-header, app-sidebar, nav-main, nav-footer. */
export interface NavItem {
    title: string;
    href?: string;
    url?: string;
    icon?: React.ComponentType<{ className?: string }>;
    isActive?: boolean;
    items?: NavItem[];
    external?: boolean;
}

/** Props accepted by AuthSimpleLayout / AuthSplitLayout. */
export interface AuthLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

/** Props accepted by AppSidebarLayout / AppHeaderLayout. */
export interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

// ── Flash notification shape (shared by HandleInertiaRequests) ────────────────
export type NotificationVariant = 'success' | 'error' | 'warning' | 'info';

export interface AppNotification {
    variant: NotificationVariant;
    title: string;
    description?: string;
}

// ── Inertia shared page props ──────────────────────────────────────────────────
export interface SharedData {
    auth: { user: AuthUser | null };
    subscription: Subscription | null;
    plans: Record<string, Plan>;
    flash: { success?: string; error?: string };
    notification: AppNotification | null;
    name: string;
    [key: string]: unknown;
}
