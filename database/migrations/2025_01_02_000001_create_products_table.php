<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Inventory domain — products table.
 * quantity is the canonical stock level (updated via StockMovements, not direct writes).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->string('name');
            $table->string('unit')->default('piece'); // carton, bag, bottle, piece …
            $table->decimal('cost_price', 12, 2)->unsigned()->default(0);
            $table->decimal('selling_price', 12, 2)->unsigned()->default(0);
            $table->decimal('quantity', 12, 4)->default(0); // decimal for sub-unit deductions
            $table->unsignedInteger('low_stock_threshold')->default(5);
            $table->string('emoji')->nullable();
            $table->string('barcode')->nullable()->index();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->index(['business_id', 'deleted_at']);
        });

        Schema::create('product_sub_units', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('product_id');
            $table->string('name'); // e.g. "pack", "tin"
            $table->unsignedInteger('ratio'); // how many sub-units in 1 parent unit
            $table->decimal('selling_price', 12, 2)->unsigned()->default(0);
            $table->timestamps();

            $table->foreign('product_id')->references('id')->on('products')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_sub_units');
        Schema::dropIfExists('products');
    }
};
