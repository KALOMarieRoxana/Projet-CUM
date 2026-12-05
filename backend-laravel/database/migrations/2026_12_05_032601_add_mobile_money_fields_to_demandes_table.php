<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('demandes', function (Blueprint $table) {
            // Statut du paiement en ligne
            $table->string('statut_paiement')->default('non_paye')->after('est_paye');
            
            // Mode de paiement
            $table->string('mode_paiement')->nullable()->after('statut_paiement');
            
            // Détails Mobile Money
            $table->string('operateur')->nullable()->after('mode_paiement');
            $table->string('telephone_payeur')->nullable()->after('operateur');
            $table->string('reference_transaction')->nullable()->after('telephone_payeur');
            
            // Validation Admin
            $table->foreignId('verifie_par')->nullable()->after('reference_transaction');
            $table->timestamp('verifie_le')->nullable()->after('verifie_par');
            $table->text('motif_rejet')->nullable()->after('verifie_le');
        });
    }

    public function down()
    {
        Schema::table('demandes', function (Blueprint $table) {
            $table->dropColumn([
                'statut_paiement', 'mode_paiement', 'operateur', 
                'telephone_payeur', 'reference_transaction', 
                'verifie_par', 'verifie_le', 'motif_rejet'
            ]);
        });
    }
};