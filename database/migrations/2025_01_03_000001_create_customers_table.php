<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * CRM domain — customers and credit sales.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->string('name');
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('address')->nullable();
            $table->string('avatar')->nullable()->default('👤');
            $table->decimal('total_purchases', 14, 2)->unsigned()->default(0);
            $table->decimal('debt_amount', 14, 2)->default(0);
            $table->timestamp('last_seen')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->index(['business_id', 'deleted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
