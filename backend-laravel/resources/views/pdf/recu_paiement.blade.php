<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Reçu de Paiement - {{ $demande->reference }}</title>
    <style>
        @page { margin: 30px 40px; }
        body { 
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
            color: #333; 
            font-size: 13px; 
            line-height: 1.4; 
        }
        
        /* En-tête */
        .header { width: 100%; margin-bottom: 25px; border-bottom: 1px solid #E5E7EB; padding-bottom: 15px; }
        .header table { width: 100%; }
        .header td { vertical-align: middle; }
        .logo { width: 70px; height: auto; }
        .header-text h1 { margin: 0; font-size: 18px; color: #111; text-transform: uppercase; }
        .header-text p { margin: 3px 0 0 0; font-size: 11px; color: #666; }
        
        /* Titre et Tampon */
        .title-section { width: 100%; margin-bottom: 25px; }
        .title-section table { width: 100%; }
        .title-section td { vertical-align: middle; }
        .doc-title h2 { font-size: 22px; color: #4F46E5; margin: 0 0 5px 0; text-transform: uppercase; letter-spacing: 1px; }
        .doc-title .ref { font-size: 13px; font-weight: bold; color: #111; }
        .doc-title .date { font-size: 11px; color: #666; }
        
        .stamp-container { text-align: right; }
        .stamp { 
            color: #059669; 
            font-weight: bold; 
            font-size: 20px; 
            text-transform: uppercase; 
            border: 3px solid #059669; 
            padding: 6px 16px; 
            display: inline-block; 
            border-radius: 6px;
            transform: rotate(-5deg);
        }

        /* Sections d'informations */
        .info-section { margin-bottom: 20px; }
        .info-title { font-size: 13px; font-weight: bold; color: #4F46E5; border-bottom: 1.5px solid #E5E7EB; padding-bottom: 4px; margin-bottom: 10px; }
        .info-table { width: 100%; }
        .info-table td { padding: 3px 0; vertical-align: top; }
        .info-table td.label { width: 35%; color: #555; font-weight: bold; }
        .info-table td.value { color: #111; }

        /* Tableau des actes */
        .actes-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .actes-table th { background-color: #F9FAFB; color: #374151; font-weight: bold; padding: 8px; text-align: left; border-bottom: 1.5px solid #E5E7EB; font-size: 12px; }
        .actes-table td { padding: 8px; border-bottom: 1px solid #E5E7EB; font-size: 12px; }
        .actes-table .text-right { text-align: right; }
        .actes-table .text-center { text-align: center; }
        
        /* Total */
        .total-container { width: 100%; margin-top: 15px; }
        .total-table { width: 50%; float: right; border-collapse: collapse; }
        .total-table td { padding: 8px; font-size: 15px; font-weight: bold; }
        .total-table td.label { text-align: right; color: #555; border-top: 2px solid #4F46E5; }
        .total-table td.value { text-align: right; color: #059669; border-top: 2px solid #4F46E5; }
        
        /* Signature */
        .signature { margin-top: 40px; text-align: right; padding-right: 20px; }
        .signature p { margin: 0; font-size: 12px; color: #555; }
        .signature .name { margin-top: 35px; font-weight: bold; border-top: 1px solid #333; display: inline-block; padding-top: 4px; color: #111; }

        /* Pied de page */
        .footer { position: fixed; bottom: 0; width: 100%; text-align: center; font-size: 10px; color: #9CA3AF; border-top: 1px solid #E5E7EB; padding-top: 8px; }
    </style>
</head>
<body>

    <!-- En-tête avec Logo -->
    <div class="header">
        <table>
            <tr>
                <td style="width: 15%;">
                    <img src="{{ public_path('images/logo.png') }}" alt="Logo CUM" class="logo">
                </td>
                <td class="header-text" style="width: 85%;">
                    <h1>Commune Urbaine de Mahajanga</h1>
                    <p>Portail Citoyen - Service d'État Civil</p>
                </td>
            </tr>
        </table>
    </div>

    <!-- Titre + Tampon -->
    <div class="title-section">
        <table>
            <tr>
                <td style="width: 60%;" class="doc-title">
                    <h2>Reçu de Paiement</h2>
                    <div class="ref">Référence Demande : {{ $demande->reference }}</div>
                    <div class="date">N° Reçu : {{ str_pad($demande->id_demande, 6, '0', STR_PAD_LEFT) }}/{{ now()->format('Y') }}</div>
                </td>
                <td style="width: 40%;" class="stamp-container">
                    <div class="stamp">Payé en ligne</div>
                </td>
            </tr>
        </table>
    </div>

    <!-- Informations Citoyen -->
    <div class="info-section">
        <div class="info-title">Informations du Citoyen</div>
        <table class="info-table">
            <tr>
                <td class="label">Nom et Prénom(s) :</td>
                <td class="value">{{ $demande->demandeur_prenom }} {{ $demande->demandeur_nom }}</td>
            </tr>
            <tr>
                <td class="label">Contact :</td>
                <td class="value">{{ $demande->demandeur_contact ?? 'Non renseigné' }}</td>
            </tr>
        </table>
    </div>

    <!-- Informations Paiement -->
    <div class="info-section">
        <div class="info-title">Détails du Paiement</div>
        <table class="info-table">
            <tr>
                <td class="label">Méthode :</td>
                <td class="value">{{ strtoupper($demande->mode_paiement) }}</td>
            </tr>
            @if($demande->mode_paiement === 'mobile_money')
            <tr>
                <td class="label">Opérateur :</td>
                <td class="value">{{ ucfirst($demande->operateur) }} Money</td>
            </tr>
            <tr>
                <td class="label">N° de téléphone :</td>
                <td class="value">{{ $demande->telephone_payeur }}</td>
            </tr>
            <tr>
                <td class="label">Réf. Transaction :</td>
                <td class="value" style="font-family: monospace; font-weight: bold; color: #D97706;">{{ $demande->reference_transaction }}</td>
            </tr>
            @endif
            <tr>
                <td class="label">Date de validation :</td>
                <td class="value">{{ $demande->verifie_le ? $demande->verifie_le->format('d/m/Y à H:i') : now()->format('d/m/Y à H:i') }}</td>
            </tr>
        </table>
    </div>

    <!-- Détail des actes -->
    <div class="info-section">
        <div class="info-title">Détail des Actes Demandés</div>
        <table class="actes-table">
            <thead>
                <tr>
                    <th style="width: 50%;">Désignation</th>
                    <th class="text-center" style="width: 15%;">Quantité</th>
                    <th class="text-right" style="width: 15%;">P.U (Ar)</th>
                    <th class="text-right" style="width: 20%;">Total (Ar)</th>
                </tr>
            </thead>
            <tbody>
                @php $grandTotal = 0; @endphp
                @foreach($demande->demandeActes as $acte)
                    @php 
                        $prixTotal = $acte->prix_unitaire * $acte->quantite;
                        $grandTotal += $prixTotal;
                    @endphp
                    <tr>
                        <td>
                            {{ $acte->typeActe->nom ?? 'Acte civil' }} 
                            @if($acte->langue) ({{ strtoupper($acte->langue) }}) @endif
                        </td>
                        <td class="text-center">{{ $acte->quantite }}</td>
                        <td class="text-right">{{ number_format($acte->prix_unitaire, 0, ',', ' ') }}</td>
                        <td class="text-right">{{ number_format($prixTotal, 0, ',', ' ') }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <!-- Total -->
    <div class="total-container">
        <table class="total-table">
            <tr>
                <td class="label">Total payé :</td>
                <td class="value">{{ number_format($grandTotal, 0, ',', ' ') }} Ar</td>
            </tr>
        </table>
        <div style="clear: both;"></div>
    </div>

    <!-- Signature -->
    <div class="signature">
        <p>Le Chef de Service</p>
        <div class="name">Signature et Cachet</div>
    </div>

    <!-- Pied de page -->
    <div class="footer">
        <p>Ce reçu est généré électroniquement et fait foi de paiement pour les frais d'état civil.</p>
        <p>© {{ date('Y') }} Commune Urbaine de Mahajanga - Portail Citoyen. Tous droits réservés.</p>
    </div>

</body>
</html>