<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Support tickets and sync tracking tables.
 *
 * sync_log: Tracks the last successful sync per entity type per business.
 * Used by the client to fetch only records updated since last_synced_at.
 * This avoids full-table pulls on every sync cycle.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('support_tickets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('subject');
            $table->text('message');
            $table->string('status')->default('open'); // open | in_progress | resolved
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
        });

        Schema::create('sync_log', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->unsignedBigInteger('user_id'); // which device/user last synced
            $table->string('entity_type'); // products | sales | customers | …
            $table->timestamp('last_synced_at');
            $table->unsignedBigInteger('records_pushed')->default(0);
            $table->unsignedBigInteger('records_pulled')->default(0);
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->unique(['business_id', 'user_id', 'entity_type']);
        });

        // Per-business daily overhead / fuel cost
        Schema::create('overhead_entries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('business_id');
            $table->unsignedBigInteger('user_id')->nullable();
            $table->decimal('amount', 12, 2)->unsigned()->default(0);
            $table->string('label')->nullable()->default('Fuel / Overhead');
            $table->date('entry_date');
            $table->timestamps();

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->index(['business_id', 'entry_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('overhead_entries');
        Schema::dropIfExists('sync_log');
        Schema::dropIfExists('support_tickets');
    }
};
