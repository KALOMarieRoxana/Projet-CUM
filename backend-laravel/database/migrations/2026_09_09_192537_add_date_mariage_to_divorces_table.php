<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('divorces', 'date_mariage')) {
            Schema::table('divorces', function (Blueprint $table) {
                $table->date('date_mariage')->nullable();
            });
        }
    }

    public function down(): void
    {
        // Colonne créée par create_divorces_table : rien à supprimer ici.
    }
};