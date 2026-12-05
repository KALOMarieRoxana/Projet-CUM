<?php

namespace App\Http\Controllers;

use App\Models\Demande;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf; 

class CitoyenPaiementController extends Controller
{
    /**
     * CHOISIR LE PAIEMENT EN ESPÈCES
     */
    public function choisirEspeces(Request $request)
    {
        $request->validate(['id_demande' => 'required|exists:demandes,id_demande']);

        $demande = Demande::where('id_demande', $request->id_demande)->first();

        if (!$demande) {
            return response()->json(['message' => 'Demande introuvable.'], 404);
        }

        if (Auth::check() && $demande->citoyen_id !== Auth::user()->id_citoyens) {
            return response()->json(['message' => 'Vous n\'êtes pas autorisé à payer cette demande.'], 403);
        }

        if (!in_array($demande->statut, ['acceptée', 'acceptee'])) {
            return response()->json(['message' => 'La demande doit être acceptée.'], 422);
        }

        $demande->update([
            'mode_paiement'   => 'espece',
            'statut_paiement' => 'non_paye',
        ]);

        return response()->json(['message' => 'Paiement en espèces sélectionné.']);
    }

    /**
     * SOUMETTRE UN PAIEMENT MOBILE MONEY
     */
    public function soumettreMobileMoney(Request $request)
    {
        // ✅ ÉCRIRE DANS UN FICHIER POUR SAVOIR SI LA ROUTE EST APPELÉE
        file_put_contents(storage_path('app/debug_paiement.txt'), date('H:i:s') . " - Méthode appelée avec ID: " . $request->id_demande . "\n", FILE_APPEND);

        $request->validate([
            'id_demande'            => 'required|exists:demandes,id_demande',
            'operateur'             => 'required|in:orange,yas,airtel',
            'telephone_payeur'      => 'required|string|max:20',
            'reference_transaction' => 'required|string|max:100',
        ]);

        $demande = Demande::where('id_demande', $request->id_demande)->first();

        if (!$demande) {
            return response()->json(['message' => 'Demande introuvable.'], 404);
        }

        if (Auth::check() && $demande->citoyen_id !== Auth::user()->id_citoyens) {
            return response()->json(['message' => 'Vous n\'êtes pas autorisé à payer cette demande.'], 403);
        }

        if (!in_array($demande->statut, ['acceptée', 'acceptee'])) {
            return response()->json(['message' => 'La demande doit être acceptée.'], 422);
        }

        if (in_array($demande->statut_paiement, ['en_attente_verification', 'paye'])) {
            return response()->json(['message' => 'Un paiement est déjà en cours ou validé.'], 422);
        }

        $demande->update([
            'mode_paiement'         => 'mobile_money',
            'statut_paiement'       => 'en_attente_verification',
            'operateur'             => $request->operateur,
            'telephone_payeur'      => $request->telephone_payeur,
            'reference_transaction' => $request->reference_transaction,
            'est_paye'              => false,
        ]);

        return response()->json([
            'message' => 'Référence enregistrée. En attente de vérification.',
            'demande' => $demande->fresh(),
        ], 201);
    }
    public function telechargerRecu($id)
    {
        $demande = Demande::with(['citoyen', 'demandeActes.typeActe'])->findOrFail($id);

        // Vérifier que la demande appartient bien au citoyen connecté
        if ($demande->citoyen_id !== Auth::user()->id_citoyens) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        // Vérifier que le paiement est bien validé
        if ($demande->statut_paiement !== 'paye') {
            return response()->json(['message' => 'Le reçu n\'est disponible que pour les paiements validés.'], 403);
        }

        $pdf = Pdf::loadView('pdf.recu_paiement', compact('demande'));
         return $pdf->download("Recu_Paiement_{$demande->reference}.pdf");
    }
}