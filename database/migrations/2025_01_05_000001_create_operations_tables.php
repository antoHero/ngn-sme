<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Operations domain — suppliers, staff (linked users), branches.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->string('name');
            $table->string('contact')->nullable();
            $table->string('category')->nullable();
            $table->decimal('outstanding', 14, 2)->unsigned()->default(0);
            $table->timestamp('last_delivery')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
        });

        Schema::create('branches', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->string('name');
            $table->string('address')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
        });

        // Staff are users with role='cashier' linked to the business.
        // This table stores the staff profile/assignment separate from User auth.
        Schema::create('staff_profiles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->unsignedBigInteger('user_id')->nullable(); // null if invite not yet accepted — matches users.id (bigIncrements)
            $table->string('name');
            $table->string('role')->default('cashier'); // cashier | manager
            $table->string('phone')->nullable();
            $table->string('invite_email')->nullable();
            $table->string('invite_token')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->foreign('user_id')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff_profiles');
        Schema::dropIfExists('branches');
        Schema::dropIfExists('suppliers');
    }
};
