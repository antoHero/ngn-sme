<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Inventory domain — stock movements (append-only audit log).
 * All stock changes go through here — delta-based to prevent concurrent overwrites.
 * type: 'restock' | 'sale' | 'adjustment' | 'damage' | 'return'
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->uuid('product_id');
            $table->unsignedBigInteger('user_id')->nullable(); // who made the change
            $table->string('type'); // restock | sale | adjustment | damage | return
            $table->decimal('delta', 12, 4); // positive = added, negative = removed
            $table->decimal('quantity_after', 12, 4); // snapshot after movement
            $table->string('reason')->nullable();
            $table->uuid('sale_id')->nullable(); // if linked to a sale
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->foreign('product_id')->references('id')->on('products')->cascadeOnDelete();
            $table->index(['business_id', 'product_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
