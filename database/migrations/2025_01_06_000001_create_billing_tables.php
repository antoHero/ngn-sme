<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Billing domain — subscription plans and payment history.
 * plan: 'free' | 'growth' | 'pro'
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id')->unique();
            $table->string('plan')->default('free');
            $table->date('since')->nullable();
            $table->date('expires_at')->nullable();
            $table->string('status')->default('active'); // active | expired | cancelled
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
        });

        Schema::create('subscription_payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('subscription_id');
            $table->string('plan');
            $table->decimal('amount', 12, 2)->unsigned();
            $table->date('payment_date');
            $table->string('status')->default('paid'); // paid | pending | failed
            $table->string('reference')->nullable();
            $table->timestamps();

            $table->foreign('subscription_id')->references('id')->on('subscriptions')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_payments');
        Schema::dropIfExists('subscriptions');
    }
};
