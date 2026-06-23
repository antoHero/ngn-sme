<?php

declare(strict_types=1);

/**
 * SwiftStock billing plans — single source of truth consumed by both
 * backend (feature gating middleware) and frontend (passed via Inertia shared data).
 */
return [
    'plans' => [
        'free' => [
            'name' => 'Free',
            'description' => 'For solo traders getting started.',
            'price' => 0,
            'annualPrice' => 0,
            'accent' => '#64748b',
            'gradient' => 'from-slate-400 to-slate-500',
            'highlight' => false,
            'limits' => [
                'staff' => 1,
                'branches' => 1,
                'pnl_per_week' => 0,
                'skus' => 50,
            ],
            'features' => [
                'customer_records' => false,
                'multiple_staff' => false,
                'pnl_reports' => false,
                'supplier_management' => false,
                'debt_tracking' => false,
                'priority_support' => false,
                'multi_branch' => false,
                'advanced_analytics' => false,
                'api_access' => false,
                'account_manager' => false,
                'mulitple_branches' => false
            ],
            'perks' => [
                'Basic inventory',
                'POS & sales',
                'Low stock alerts',
                'Data export',
                '1 staff account',
                '1 branch',
                'Up to 50 Products',
                'Email Support',
                'Barcode Scanning'
            ],
        ],

        'growth' => [
            'name' => 'Growth',
            'description' => 'For growing businesses with a team.',
            'price' => 5000,
            'annualPrice' => 4000,
            'accent' => '#10b981',
            'gradient' => 'from-emerald-400 to-teal-500',
            'highlight' => true,
            'limits' => [
                'staff' => 5,
                'branches' => 3,
                'pnl_per_week' => 4,
                'skus' => 100
            ],
            'features' => [
                'customer_records' => true,
                'multiple_staff' => true,
                'pnl_reports' => true,
                'supplier_management' => true,
                'debt_tracking' => true,
                'priority_support' => true,
                'multi_branch' => true,
                'advanced_analytics' => true,
                'api_access' => false,
                'account_manager' => false,
                'unlimited_products' => false,
            ],
            'perks' => [
                'Everything in Free',
                'Customer & debt records',
                'Supplier management',
                'Up to 5 staff',
                'P&L reports (4/week)',
                'Advanced analytics',
                'Priority support',
                'AI Scan Engine',
                'Up to 100 Products',
                'Priority Support'
            ],
        ],

        'pro' => [
            'name' => 'Pro',
            'description' => 'For multi-site operations and franchises.',
            'price' => 9000,
            'annualPrice' => 7200,
            'accent' => '#7c3aed',
            'gradient' => 'from-violet-500 to-purple-600',
            'highlight' => false,
            'limits' => [
                'staff' => PHP_INT_MAX,
                'branches' => PHP_INT_MAX,
                'pnl_per_week' => PHP_INT_MAX,
                'skus' => PHP_INT_MAX
            ],
            'features' => [
                'customer_records' => true,
                'multiple_staff' => true,
                'pnl_reports' => true,
                'supplier_management' => true,
                'debt_tracking' => true,
                'priority_support' => true,
                'multi_branch' => true,
                'advanced_analytics' => true,
                'api_access' => true,
                'account_manager' => true,
                'custom_integration' => true
            ],
            'perks' => [
                'Everything in Growth',
                'Multi-branch (unlimited)',
                'Unlimited staff',
                'API access',
                'Unlimited P&L reports',
                'Dedication Manager',
                'Advanced Analytics',
                'API Access',
                'Custom Integrations',
                'Unlimited Products'
            ],
        ],
    ],
];
