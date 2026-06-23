
import Dexie from 'dexie';
import type { Table } from 'dexie';

// ── Types ──────────────────────────────────────────────────────────────────

export interface DBProduct {
    id: string; // UUID
    business_id: string;
    name: string;
    unit: string;
    cost_price: number;
    selling_price: number;
    quantity: number;
    low_stock_threshold: number;
    emoji?: string;
    barcode?: string;
    sub_unit?: { name: string; ratio: number; selling_price: number } | null;
    updated_at: string; // ISO string — used for pull-since comparison
    deleted_at?: string | null;
    _synced?: boolean; // false = created/edited offline, not yet confirmed
}

export interface DBSale {
    id: string;
    business_id: string;
    user_id?: string;
    customer_id?: string | null;
    customer_name?: string | null;
    total_amount: number;
    amount_paid: number;
    amount_owed: number;
    payment_method: string;
    pay_mode: 'full' | 'partial' | 'credit';
    settled: boolean;
    note?: string;
    transacted_at: string; // ISO string
    items: DBSaleItem[];
    _synced?: boolean;
}

export interface DBSaleItem {
    id?: string;
    product_id?: string | null;
    name: string;
    qty: number;
    sell_unit: string;
    stock_unit: string;
    deducts_qty: number;
    selling_price: number;
    cost_price: number;
}

export interface DBCustomer {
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
    credit_sales?: DBCreditSale[];
    updated_at: string;
    deleted_at?: string | null;
    _synced?: boolean;
}

export interface DBCreditSale {
    id: string;
    customer_id: string;
    sale_id: string;
    amount: number;
    paid: number;
    owed: number;
    settled: boolean;
    pay_mode?: string;
    sale_date: string;
}

export interface DBSupplier {
    id: string;
    business_id: string;
    name: string;
    contact?: string;
    category?: string;
    outstanding: number;
    last_delivery?: string;
    updated_at: string;
    _synced?: boolean;
}

export interface DBStaff {
    id: string;
    business_id: string;
    name: string;
    role: string;
    phone?: string;
    active: boolean;
    updated_at: string;
}

export interface DBSyncQueueItem {
    id?: number; // auto-increment — local only
    client_id: string; // UUID for deduplication
    type: 'sale' | 'product_upsert' | 'customer_upsert' | 'supplier_upsert';
    payload: Record<string, unknown>;
    created_at: string;
    attempts: number;
    last_error?: string;
}

export interface DBSettings {
    id: string; // always 'local'
    fuel_cost: number;
    receipt_enabled: boolean;
    oversell: boolean;
    sound: boolean;
    low_stock_alerts: boolean;
    currency: string;
    active_role: 'manager' | 'cashier';
    last_synced_at?: string;
}


class SwiftStockDB extends Dexie {
    products!: Table<DBProduct, string>;
    sales!: Table<DBSale, string>;
    customers!: Table<DBCustomer, string>;
    suppliers!: Table<DBSupplier, string>;
    staff!: Table<DBStaff, string>;
    syncQueue!: Table<DBSyncQueueItem, number>;
    settings!: Table<DBSettings, string>;

    constructor() {
        super('swiftstock_v1');

        this.version(1).stores({
            products: 'id, business_id, name, unit, updated_at, deleted_at',
            sales: 'id, business_id, customer_id, transacted_at, pay_mode, _synced',
            customers: 'id, business_id, name, updated_at, deleted_at',
            suppliers: 'id, business_id, name, updated_at',
            staff: 'id, business_id, updated_at',
            syncQueue: '++id, client_id, type, created_at, attempts',
            settings: 'id',
        });
    }
}

export const db = new SwiftStockDB();

// ── Seed default settings ────────────────────────────────────────────────────
db.settings.get('local').then((existing) => {
    if (!existing) {
        db.settings.put({
            id: 'local',
            fuel_cost: 0,
            receipt_enabled: false,
            oversell: false,
            sound: true,
            low_stock_alerts: true,
            currency: '₦ Naira',
            active_role: 'manager',
        });
    }
});
