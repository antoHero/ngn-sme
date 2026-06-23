<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Sales domain — sales (append-only, never updated) and sale items.
 * pay_mode: 'full' | 'partial' | 'credit'
 * payment_method: 'cash' | 'transfer' | 'pos' | 'credit' | 'partial+cash' | etc.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->unsignedBigInteger('user_id')->nullable(); // staff member who recorded it — matches users.id (bigIncrements)
            $table->uuid('customer_id')->nullable();
            $table->decimal('total_amount', 14, 2)->unsigned()->default(0);
            $table->decimal('amount_paid', 14, 2)->unsigned()->default(0);
            $table->decimal('amount_owed', 14, 2)->unsigned()->default(0);
            $table->string('payment_method')->default('cash');
            $table->string('pay_mode')->default('full'); // full | partial | credit
            $table->boolean('settled')->default(true);
            $table->text('note')->nullable();
            $table->timestamp('transacted_at'); // original sale timestamp (may differ from created_at for offline)
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->foreign('customer_id')->references('id')->on('customers')->nullOnDelete();
            $table->index(['business_id', 'transacted_at']);
        });

        Schema::create('sale_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('sale_id');
            $table->uuid('product_id')->nullable(); // nullable in case product is deleted
            $table->string('product_name'); // snapshot at time of sale
            $table->decimal('qty', 10, 4);
            $table->string('sell_unit');
            $table->string('stock_unit');
            $table->decimal('deducts_qty', 10, 4)->default(1); // stock deduction per qty
            $table->decimal('selling_price', 12, 2)->unsigned();
            $table->decimal('cost_price', 12, 2)->unsigned();
            $table->timestamps();

            $table->foreign('sale_id')->references('id')->on('sales')->cascadeOnDelete();
            $table->index('sale_id');
        });

        Schema::create('credit_sales', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->uuid('customer_id');
            $table->uuid('sale_id');
            $table->decimal('amount', 14, 2)->unsigned();
            $table->decimal('paid', 14, 2)->unsigned()->default(0);
            $table->decimal('owed', 14, 2);
            $table->boolean('settled')->default(false);
            $table->string('pay_mode')->nullable();
            $table->timestamp('sale_date');
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->foreign('customer_id')->references('id')->on('customers')->cascadeOnDelete();
            $table->foreign('sale_id')->references('id')->on('sales')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('credit_sales');
        Schema::dropIfExists('sale_items');
        Schema::dropIfExists('sales');
    }
};
