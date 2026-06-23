<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Extends users with business tenancy, role, and avatar.
 * role: 'manager' | 'cashier' — drives feature gating on the frontend.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->uuid('business_id')->nullable()->after('id');
            $table->string('role')->default('manager')->after('name'); // manager | cashier
            $table->string('avatar')->nullable()->after('role');
            $table->string('phone')->nullable()->after('avatar');

            $table->foreign('business_id')
                ->references('id')
                ->on('businesses')
                ->nullOnDelete();

            $table->index('business_id');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['business_id']);
            $table->dropColumn(['business_id', 'role', 'avatar', 'phone']);
        });
    }
};
