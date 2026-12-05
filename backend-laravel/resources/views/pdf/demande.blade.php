<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Demande {{ $demande->reference }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: DejaVu Sans, sans-serif; 
            font-size: 10.5px; 
            color: #333; 
            padding: 20px;
        }
        
        /* ═══════════════════════════════════════════════════════════ */
        /* EN-TÊTE OFFICIEL                                            */
        /* ═══════════════════════════════════════════════════════════ */
        .entete-officiel {
            width: 100%;
            padding-bottom: 10px;
            margin-bottom: 12px;
            border-bottom: 2px solid #1E40AF;
        }
        .entete-table { width: 100%; border-collapse: collapse; }
        .entete-gauche { width: 60%; vertical-align: middle; text-align: left; }
        .entete-gauche-inner { border-collapse: collapse; }
        .entete-logo-cell { width: 80px; vertical-align: middle; text-align: center; padding-right: 10px; }
        .entete-logo { width: 70px; height: 70px; object-fit: contain; }
        .entete-texte-cell { vertical-align: middle; text-align: left; padding-left: 10px; }
        .entete-ligne1 { font-size: 16px; font-weight: bold; color: #1E3A8A; letter-spacing: 0.3px; margin-bottom: 2px; }
        .entete-ligne2 { font-size: 14px; color: #1E3A8A; letter-spacing: 0.3px; }
        .entete-droite { text-align: right; vertical-align: middle; font-size: 10px; color: #374151; }
        .entete-info { margin-bottom: 2px; }
        .entete-info-label { font-weight: bold; color: #1E3A8A; margin-right: 4px; }
        .entete-info-value { color: #111827; font-family: DejaVu Sans Mono, monospace; }

        /* ═══════════════════════════════════════════════════════════ */
        /* TITRE + TAMPON                                              */
        /* ═══════════════════════════════════════════════════════════ */
        .titre-section {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        .titre-section td { vertical-align: middle; }
        .titre-demande { font-size: 15px; font-weight: bold; color: #1E3A8A; letter-spacing: 0.5px; }
        
        .tampon {
            display: inline-block;
            transform: rotate(-5deg);
            border: 3px solid;
            font-size: 18px;
            font-weight: bold;
            padding: 4px 12px;
            border-radius: 6px;
            letter-spacing: 2px;
        }
        .tampon-paye { border-color: #10B981; color: #10B981; background-color: rgba(16, 185, 129, 0.1); }
        .tampon-non-paye { border-color: #DC2626; color: #DC2626; background-color: rgba(220, 38, 38, 0.1); }

        /* ═══════════════════════════════════════════════════════════ */
        /* LIGNE RÉFÉRENCE/STATUT                                      */
        /* ═══════════════════════════════════════════════════════════ */
        .ligne-reference-statut {
            width: 100%;
            margin-bottom: 12px;
            padding: 8px 12px;
            background: #F9FAFB;
            border: 1px solid #E5E7EB;
            border-radius: 6px;
        }
        .ref-statut-table { width: 100%; border-collapse: collapse; }
        .ref-cell { text-align: left; vertical-align: middle; font-size: 10.5px; }
        .statut-cell { text-align: right; vertical-align: middle; font-size: 10.5px; }
        .ref-label { font-weight: bold; color: #1E3A8A; margin-right: 4px; }
        .ref-value { color: #111827; font-family: DejaVu Sans Mono, monospace; }
        .statut-label { font-weight: bold; color: #1E3A8A; margin-right: 6px; }
        .statut-value { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 9px; font-weight: bold; color: #FFF; }
        .statut-acceptee { background: #10B981; }
        .statut-refusee  { background: #DC2626; }
        .statut-attente  { background: #F59E0B; }

        /* ═══════════════════════════════════════════════════════════ */
        /* SECTION UNIFIÉE                                             */
        /* ═══════════════════════════════════════════════════════════ */
        .section {
            margin-bottom: 12px;
            border: 1px solid #E5E7EB;
            border-radius: 6px;
            overflow: hidden;
        }
        .section-title {
            background: #EEF2FF;
            color: #4F46E5;
            padding: 6px 12px;
            font-size: 11px;
            font-weight: bold;
            border-bottom: 1px solid #E5E7EB;
        }
        .section-content { padding: 10px 12px; }

        /* ═══════════════════════════════════════════════════════════ */
        /* TABLE INFOS (SANS SÉPARATION)                               */
        /* ═══════════════════════════════════════════════════════════ */
        .info-table { width: 100%; border-collapse: collapse; }
        .info-table td {
            padding: 4px 6px;
            border-bottom: 1px solid #F3F4F6;
            vertical-align: top;
            font-size: 10.5px;
        }
        .info-table td:first-child {
            font-weight: bold;
            color: #374151;
            width: 25%;
        }
        .info-table td:last-child {
            color: #111827;
        }
        .info-table tr:last-child td { border-bottom: none; }

        /* ═══════════════════════════════════════════════════════════ */
        /* TABLEAU DES ACTES                                           */
        /* ═══════════════════════════════════════════════════════════ */
        .actes-table { width: 100%; border-collapse: collapse; font-size: 9.5px; }
        .actes-table th {
            background: #F3F4F6;
            color: #374151;
            padding: 6px 4px;
            text-align: left;
            font-weight: bold;
            border-bottom: 1.5px solid #E5E7EB;
            font-size: 9.5px;
        }
        .actes-table td {
            padding: 6px 4px;
            border-bottom: 1px solid #F3F4F6;
            vertical-align: top;
        }
        .actes-table tr:last-child td { border-bottom: none; }
        .actes-table .type-acte { font-weight: bold; color: #111827; }
        .actes-table .sous-type { color: #4F46E5; font-weight: 600; }
        .actes-table .no-sous-type { color: #9CA3AF; font-style: italic; }
        .actes-table .total-row { background: #EEF2FF; font-weight: bold; font-size: 11px; }
        .actes-table .total-row td { padding: 8px 4px; color: #4F46E5; border-top: 1.5px solid #4F46E5; }

        /* ═══════════════════════════════════════════════════════════ */
        /* BADGES                                                      */
        /* ═══════════════════════════════════════════════════════════ */
        .badge-langue { display: inline-block; padding: 1px 4px; border-radius: 6px; font-size: 8px; font-weight: bold; }
        .badge-mg { background: #FEF3C7; color: #92400E; }
        .badge-fr { background: #DBEAFE; color: #1E40AF; }
        
        .badge-service { display: inline-block; padding: 1px 6px; border-radius: 6px; font-size: 8.5px; font-weight: bold; }
        .badge-standard { background: #EEF2FF; color: #4F46E5; }
        .badge-express { background: #FEF3C7; color: #D97706; }

        /* ═══════════════════════════════════════════════════════════ */
        /* SIGNATURE EN BAS                                            */
        /* ═══════════════════════════════════════════════════════════ */
        .signature-section {
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #E5E7EB;
        }
        .signature-table { width: 100%; border-collapse: collapse; }
        .signature-right { width: 100%; text-align: center; vertical-align: bottom; font-size: 10px; color: #374151; }
        .signature-right .label { font-weight: bold; margin-bottom: 2px; }
        .signature-right .date { font-size: 9px; color: #6B7280; }

        /* ═══════════════════════════════════════════════════════════ */
        /* FOOTER                                                      */
        /* ═══════════════════════════════════════════════════════════ */
        .footer {
            position: fixed;
            bottom: 0; left: 0; right: 0;
            text-align: center;
            font-size: 8px;
            color: #9CA3AF;
            border-top: 1px solid #E5E7EB;
            padding: 6px;
            background: #FFF;
        }
    </style>
</head>
<body>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- EN-TÊTE OFFICIEL                                            -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <div class="entete-officiel">
        <table class="entete-table">
            <tr>
                <td class="entete-gauche">
                    <table class="entete-gauche-inner">
                        <tr>
                            <td class="entete-logo-cell">
                                <img src="{{ public_path('images/logo.png') }}" alt="Logo" class="entete-logo">
                            </td>
                            <td class="entete-texte-cell">
                                <div class="entete-ligne1">République de Madagascar</div>
                                <div class="entete-ligne2">État civil</div>
                            </td>
                        </tr>
                    </table>
                </td>
                <td class="entete-droite">
                    <div class="entete-info">
                        <span class="entete-info-label">Date d'édition :</span>
                        <span class="entete-info-value">{{ $date_generation }}</span>
                    </div>
                    <div class="entete-info">
                        <span class="entete-info-label">Référence :</span>
                        <span class="entete-info-value">{{ $demande->reference }}</span>
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- TITRE + TAMPON                                              -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <table class="titre-section">
        <tr>
            <td style="text-align: left; width: 50%;">
                <div class="titre-demande">Demande d'acte d'état civil</div>
            </td>
            <td style="text-align: right; width: 50%;">
                @if($demande->est_paye)
                    <div class="tampon tampon-paye">PAYÉ</div>
                @else
                    <div class="tampon tampon-non-paye">NON PAYÉ</div>
                @endif
            </td>
        </tr>
    </table>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- LIGNE RÉFÉRENCE/STATUT                                      -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <div class="ligne-reference-statut">
        <table class="ref-statut-table">
            <tr>
                <td class="ref-cell">
                    <span class="ref-label">Référence :</span>
                    <span class="ref-value">{{ $demande->reference }}</span>
                </td>
                <td class="statut-cell">
                    <span class="statut-label">Statut :</span>
                    @if($demande->statut === 'acceptée' || $demande->statut === 'acceptee')
                        <span class="statut-value statut-acceptee">✅ Acceptée</span>
                    @elseif($demande->statut === 'refusée' || $demande->statut === 'refusee')
                        <span class="statut-value statut-refusee">❌ Refusée</span>
                    @else
                        <span class="statut-value statut-attente">⏳ En attente</span>
                    @endif
                </td>
            </tr>
        </table>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- INFORMATIONS (DANS UNE SEULE SECTION)                       -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <div class="section">
        <div class="section-title">📋 INFORMATIONS</div>
        <div class="section-content">
            <table class="info-table">
                <tr>
                    <td>Demandeur (Nom, Prénom) :</td>
                    <td>{{ $demande->demandeur_nom }} {{ $demande->demandeur_prenom }}</td>
                </tr>
                <tr>
                    <td>Concerné (Nom, Prénom) :</td>
                    <td>{{ $demande->personne_nom }} {{ $demande->personne_prenom }}</td>
                </tr>
                <tr>
                    <td>Adresse :</td>
                    <td>{{ $demande->demandeur_adresse }}</td>
                </tr>
                <tr>
                    <td>Date de naissance :</td>
                    <td>
                        {{ $demande->personne_date_naissance 
                            ? \Carbon\Carbon::parse($demande->personne_date_naissance)->format('d/m/Y') 
                            : 'Non renseignée' }}
                    </td>
                </tr>
                <tr>
                    <td>Contact :</td>
                    <td>{{ $demande->demandeur_contact }}</td>
                </tr>
                <tr>
                    <td>Lieu de naissance :</td>
                    <td>{{ $demande->personne_lieu_naissance }}</td>
                </tr>
                <tr>
                    <td>Relation :</td>
                    <td>{{ $demande->demandeur_relation ?? 'Non spécifiée' }}</td>
                </tr>
                <tr>
                    <td>Service :</td>
                    <td>
                        @if($demande->service === 'express')
                            <span class="badge-service badge-express">Express</span>
                        @else
                            <span class="badge-service badge-standard">Standard</span>
                        @endif
                    </td>
                </tr>
            </table>
        </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- LISTE DES ACTES DEMANDÉS                                    -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <div class="section">
        <div class="section-title">📋 LISTE DES ACTES DEMANDÉS</div>
        <div class="section-content">
            <table class="actes-table">
                <thead>
                    <tr>
                        <th style="width: 4%;">#</th>
                        <th style="width: 18%;">Type d'acte</th>
                        <th style="width: 20%;">Sous-type</th>
                        <th style="width: 10%;">Langue</th>
                        <th style="width: 8%; text-align: center;">Qté</th>
                        <th style="width: 10%; text-align: center;">Service</th>
                        <th style="width: 15%; text-align: right;">Prix unitaire</th>
                        <th style="width: 15%; text-align: right;">Sous-total</th>
                    </tr>
                </thead>
                <tbody>
                    @php
                        $numero = 1;
                        $totalGeneral = 0;
                    @endphp

                    @forelse($actes as $acte)
                        @php
                            $typeActe = $acte->typeActe;
                            $supplement = $acte->supplement;
                            $langue = strtoupper($acte->langue ?? 'MG');
                            $prixActe = floatval($acte->prix_acte ?? 0);
                            $prixSupp = floatval($acte->prix_supplement ?? 0);
                            $qteActe = intval($acte->quantite ?? 1);
                            $qteSupp = intval($acte->quantite_supplement ?? 0);

                            $sousTotalActe = $prixActe * $qteActe;
                            $sousTotalSupp = ($supplement && $qteSupp > 0) ? ($prixSupp * $qteSupp) : 0;
                            $sousTotal = $sousTotalActe + $sousTotalSupp;

                            $totalGeneral += $sousTotal;
                            $serviceActe = $acte->type_service ?? $demande->service ?? 'standard';
                        @endphp
                        <tr>
                            <td style="text-align: center;">{{ $numero++ }}</td>
                            <td class="type-acte">{{ $typeActe->nom ?? 'Acte' }}</td>
                            <td>
                                @if($supplement)
                                    <span class="sous-type">📋 {{ $supplement->nom }}</span>
                                @else
                                    <span class="no-sous-type">— Aucun —</span>
                                @endif
                            </td>
                            <td>
                                <span class="badge-langue {{ $langue === 'MG' ? 'badge-mg' : 'badge-fr' }}">
                                    {{ $langue === 'MG' ? '🇲🇬 MG' : '🇫🇷 FR' }}
                                </span>
                            </td>
                            <td style="text-align: center; font-weight: bold;">
                                {{ $qteActe }}
                                @if($supplement && $qteSupp > 0)
                                    <br><small style="color: #4F46E5;">+ {{ $qteSupp }} doc</small>
                                @endif
                            </td>
                            <td style="text-align: center;">
                                {{-- ✅ AFFICHAGE EN TEXTE SANS ICÔNE --}}
                                @if($serviceActe === 'express')
                                    <span class="badge-service badge-express">Express</span>
                                @else
                                    <span class="badge-service badge-standard">Standard</span>
                                @endif
                            </td>
                            <td style="text-align: right;">
                                @if($supplement && $prixSupp > 0)
                                    {{ number_format($prixActe, 0, ',', ' ') }} Ar
                                    <br><small style="color: #4F46E5;">+ {{ number_format($prixSupp, 0, ',', ' ') }} Ar</small>
                                @else
                                    {{ number_format($prixActe, 0, ',', ' ') }} Ar
                                @endif
                            </td>
                            <td style="text-align: right; font-weight: bold; color: #4F46E5;">
                                {{ number_format($sousTotal, 0, ',', ' ') }} Ar
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" style="text-align: center; color: #9CA3AF; padding: 15px;">
                                Aucun acte demandé
                            </td>
                        </tr>
                    @endforelse

                    @if(count($actes) > 0)
                    <tr class="total-row">
                        <td colspan="7" style="text-align: right;">TOTAL GÉNÉRAL</td>
                        <td style="text-align: right;">{{ number_format($totalGeneral, 0, ',', ' ') }} Ar</td>
                    </tr>
                    @endif
                </tbody>
            </table>
        </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- SIGNATURE EN BAS                                            -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <div class="signature-section">
        <table class="signature-table">
            <tr>
                <td class="signature-right">
                    <div class="label">L'Officier d'État Civil</div>
                    <div class="date">Fait à ........................., le {{ $date_generation }}</div>
                </td>
            </tr>
        </table>
    </div>

    <!-- ═══════════════════════════════════════════════════════════ -->
    <!-- FOOTER                                                      -->
    <!-- ═══════════════════════════════════════════════════════════ -->
    <div class="footer">
        Document généré le {{ $date_generation }} - Référence : {{ $demande->reference }}
        <br>
        Ce document est généré automatiquement. Toute reproduction non autorisée est interdite.
    </div>

</body>
</html>