@extends('layouts.admin')

@section('title', 'Paiement des demandes')

@section('content')

{{-- ═══════════ HEADER ═══════════ --}}
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h4 class="mb-0 fw-bold">Paiement des demandes</h4>
        <small class="text-muted">Gestion des encaissements et vérifications</small>
    </div>
    <nav>
        <span class="text-muted">Maison</span> &gt; <span>Paiement</span>
    </nav>
</div>

{{-- ═══════════ ALERTES ═══════════ --}}
@if(session('success'))
    <div class="alert alert-success alert-dismissible fade show">
        <i class="bi bi-check-circle"></i> {{ session('success') }}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
@endif
@if(session('error'))
    <div class="alert alert-danger alert-dismissible fade show">
        <i class="bi bi-exclamation-circle"></i> {{ session('error') }}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
@endif

{{-- ═══════════ STATS ═══════════ --}}
<div class="row g-3 mb-4">
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#eef2ff;color:#4f46e5;">
                <i class="bi bi-file-earmark-text fs-4"></i>
            </div>
            <div>
                <h3 class="fw-bold mb-0">{{ $stats['total'] }}</h3>
                <p class="text-muted small mb-0">Demandes acceptées</p>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#ecfdf5;color:#059669;">
                <i class="bi bi-check-circle fs-4"></i>
            </div>
            <div>
                <h3 class="fw-bold mb-0">{{ $stats['paye'] }}</h3>
                <p class="text-muted small mb-0">Payées</p>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#fef2f2;color:#dc2626;">
                <i class="bi bi-x-circle fs-4"></i>
            </div>
            <div>
                <h3 class="fw-bold mb-0">{{ $stats['non_paye'] }}</h3>
                <p class="text-muted small mb-0">Non payées</p>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#fef3c7;color:#d97706;">
                <i class="bi bi-hourglass-split fs-4"></i>
            </div>
            <div>
                <h3 class="fw-bold mb-0">{{ $stats['en_attente_verification'] ?? 0 }}</h3>
                <p class="text-muted small mb-0">En attente (En ligne)</p>
            </div>
        </div>
    </div>
</div>

{{-- ═══════════════════════════════════════════════════════════ --}}
{{-- ✅ SECTION PAIEMENTS MOBILE MONEY (STYLE COMPACT)         --}}
{{-- ═══════════════════════════════════════════════════════════ --}}
@if(isset($paiementsEnLigne) && $paiementsEnLigne->count() > 0)
<div class="mb-4">
    <h6 class="fw-bold mb-3" style="color: #374151;">Paiements Mobile Money en attente</h6>
    
    <div class="d-flex flex-column gap-2">
        @foreach($paiementsEnLigne as $demande)
            <div class="card border-0 shadow-sm" style="border-radius: 10px;">
                <div class="card-body p-3">
                    
                    {{-- Ligne 1 : Référence, Badge, Date --}}
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div class="d-flex align-items-center gap-2">
                            <strong class="text-dark" style="font-size: 15px;">{{ $demande->reference }}</strong>
                            <span class="badge rounded-pill" style="background-color: #D1FAE5; color: #065F46; font-weight: 500;">
                                Acceptée
                            </span>
                            <span class="text-muted" style="font-size: 13px;">
                                {{ $demande->created_at->format('d/m/Y') }}
                            </span>
                        </div>
                        
                        {{-- Bouton Détails --}}
                        <button class="btn btn-sm btn-outline-primary" style="border-radius: 6px; font-size: 13px;" 
                                onclick="ouvrirDetailsPaiement(
                                    '{{ $demande->reference }}',
                                    '{{ $demande->demandeur_prenom }} {{ $demande->demandeur_nom }}',
                                    '{{ $demande->demandeur_contact }}',
                                    '{{ $demande->demandeur_adresse }}',
                                    '{{ $demande->personne_prenom }} {{ $demande->personne_nom }}',
                                    '{{ $demande->personne_lieu_naissance }}',
                                    '{{ $demande->personne_date_naissance ? \Carbon\Carbon::parse($demande->personne_date_naissance)->format('d/m/Y') : '' }}',
                                    '{{ $demande->nombre_actes }}',
                                    '{{ number_format($demande->prix_total, 0, ',', ' ') }}',
                                    '{{ $demande->operateur }}',
                                    '{{ $demande->telephone_payeur }}',
                                    '{{ $demande->reference_transaction }}',
                                    '{{ route('admin.paiements.valider-en-ligne', $demande->id_demande) }}',
                                    '{{ route('admin.paiements.rejeter-en-ligne', $demande->id_demande) }}'
                                )">
                            <i class="bi bi-eye"></i> Détails
                        </button>
                    </div>

                    {{-- Ligne 2 : Demandeur, Concerné, Actes, Prix --}}
                    <div class="d-flex flex-wrap gap-4 text-muted" style="font-size: 13px;">
                        <div><span class="fw-semibold text-dark">Demandeur :</span> {{ $demande->demandeur_prenom }} {{ $demande->demandeur_nom }}</div>
                        <div><span class="fw-semibold text-dark">Concerné :</span> {{ $demande->personne_prenom }} {{ $demande->personne_nom }}</div>
                        <div><span class="fw-semibold text-dark">Total actes :</span> {{ $demande->nombre_actes }}</div>
                        <div><span class="fw-semibold text-dark">Total :</span> <span class="fw-bold" style="color: #4F46E5;">{{ number_format($demande->prix_total, 0, ',', ' ') }} Ar</span></div>
                    </div>

                    {{-- Ligne 3 : Détails de l'acte et Logo Opérateur --}}
                    <div class="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-file-earmark-text"></i>
                            <span style="font-size: 13px;">{{ $demande->demandeActes->first()->typeActe->nom ?? 'Acte' }}</span>
                            <span class="badge bg-warning text-dark" style="font-size: 11px;">x {{ $demande->nombre_actes }}</span>
                        </div>
                        
                        <div class="d-flex align-items-center gap-3">
                            {{-- Logo de l'opérateur --}}
                            <div class="d-flex align-items-center gap-2">
                                @if($demande->operateur === 'orange')
                                    <img src="{{ asset('images/orange.png') }}" alt="Orange" style="height: 20px;">
                                    <span style="font-size: 12px;">{{ $demande->telephone_payeur }}</span>
                                @elseif($demande->operateur === 'yas')
                                    <img src="{{ asset('images/yas.png') }}" alt="Yas" style="height: 20px;">
                                    <span style="font-size: 12px;">{{ $demande->telephone_payeur }}</span>
                                @elseif($demande->operateur === 'airtel')
                                    <img src="{{ asset('images/airtel.png') }}" alt="Airtel" style="height: 20px;">
                                    <span style="font-size: 12px;">{{ $demande->telephone_payeur }}</span>
                                @endif
                            </div>

                            {{-- Boutons d'action --}}
                            <div>
                                <form action="{{ route('admin.paiements.valider-en-ligne', $demande->id_demande) }}" method="POST" class="d-inline">
                                    @csrf
                                    <button type="submit" class="btn btn-sm btn-success" onclick="return confirm('Confirmer ?')">
                                        Valider
                                    </button>
                                </form>
                                <form action="{{ route('admin.paiements.rejeter-en-ligne', $demande->id_demande) }}" method="POST" class="d-inline">
                                    @csrf
                                    <input type="hidden" name="motif_rejet" id="motif_{{ $demande->id_demande }}">
                                    <button type="button" class="btn btn-sm btn-outline-danger" onclick="demanderMotifRejet({{ $demande->id_demande }})">
                                        Rejeter
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        @endforeach
    </div>
</div>
@endif

{{-- ═══════════ RECHERCHE PAR RÉFÉRENCE ═══════════ --}}
<div class="content-card p-4 mb-4 mt-4">
    <h5 class="fw-bold mb-3">
        <i class="bi bi-search text-primary"></i> Rechercher une demande pour encaissement (espèces)
    </h5>
    <form method="GET" action="{{ route('admin.paiements.index') }}">
        <div class="d-flex justify-content-between gap-3 flex-wrap">
            <input type="text" name="reference" class="form-control" placeholder="Entrez la référence..." value="{{ $reference }}" style="max-width: 500px;">
            <button type="submit" class="btn btn-primary"><i class="bi bi-search"></i> Rechercher</button>
        </div>
    </form>
</div>

{{-- ═══════════ RÉSULTATS ═══════════ --}}
@if($reference)
    @if($demandes && $demandes->count() > 0)
        @foreach($demandes as $demande)
            <div class="content-card mb-4 p-4">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h4 class="mb-1 fw-bold">Référence : {{ $demande->reference }}</h4>
                        <small class="text-muted">#{{ $demande->id_demande }} — {{ $demande->created_at->format('d/m/Y H:i') }}</small>
                    </div>
                    @if($demande->est_paye)
                        <span class="badge bg-success fs-6 px-3 py-2"><i class="bi bi-check-circle"></i> PAYÉ</span>
                    @elseif($demande->statut_paiement === 'en_attente_verification')
                        <span class="badge bg-warning text-dark fs-6 px-3 py-2"><i class="bi bi-hourglass-split"></i> EN ATTENTE</span>
                    @else
                        <span class="badge bg-danger fs-6 px-3 py-2"><i class="bi bi-x-circle"></i> NON PAYÉ</span>
                    @endif
                </div>
                <hr>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <h6 class="fw-bold text-primary mb-2"><i class="bi bi-person"></i> Demandeur</h6>
                        <table class="table table-sm table-borderless mb-0">
                            <tr><td width="140"><strong>Nom :</strong></td><td>{{ $demande->demandeur_nom }}</td></tr>
                            <tr><td><strong>Prénom :</strong></td><td>{{ $demande->demandeur_prenom }}</td></tr>
                            <tr><td><strong>Contact :</strong></td><td>{{ $demande->demandeur_contact }}</td></tr>
                        </table>
                    </div>
                    <div class="col-md-6">
                        <h6 class="fw-bold text-primary mb-2"><i class="bi bi-file-text"></i> Informations</h6>
                        <table class="table table-sm table-borderless mb-0">
                            <tr><td width="140"><strong>Service :</strong></td><td>{{ ucfirst($demande->service) }}</td></tr>
                            <tr><td><strong>Nombre d'actes :</strong></td><td>{{ $demande->nombre_actes }}</td></tr>
                        </table>
                    </div>
                </div>
                <div style="padding: 20px; background: #EEF2FF; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <div>
                        <div class="text-muted small mb-1">MONTANT À PAYER</div>
                        <div style="font-size: 28px; font-weight: 800; color: #4F46E5;">{{ number_format($demande->prix_total ?? 0, 0, ',', ' ') }} Ar</div>
                    </div>
                </div>
                
                {{-- ✅ ACTIONS (Boutons) --}}
                <div class="text-end">
                    @if($demande->est_paye)
                        <a href="{{ route('admin.paiements.recu', $demande->id_demande) }}" target="_blank" class="btn btn-outline-primary btn-sm me-2">
                            <i class="bi bi-file-earmark-pdf"></i> Télécharger le reçu
                        </a>
                        <form action="{{ route('admin.paiements.annuler', $demande->id_demande) }}" method="POST" class="d-inline" onsubmit="return confirm('Annuler ce paiement ?');">
                            @csrf
                            <button type="submit" class="btn btn-outline-danger btn-sm">
                                <i class="bi bi-arrow-counterclockwise"></i> Annuler le paiement
                            </button>
                        </form>
                    @elseif($demande->statut_paiement === 'en_attente_verification')
                        <span class="text-warning fw-bold"><i class="bi bi-info-circle"></i> En attente de vérification</span>
                    @else
                        <form action="{{ route('admin.paiements.marquer-paye', $demande->id_demande) }}" method="POST" class="d-inline">
                            @csrf
                            <button type="submit" class="btn btn-success px-4">
                                <i class="bi bi-cash-coin"></i> Marquer comme PAYÉ (espèces)
                            </button>
                        </form>
                    @endif
                </div>
            </div>
        @endforeach
    @else
        <div class="content-card p-5 text-center">
            <i class="bi bi-search" style="font-size: 64px; color: #9CA3AF;"></i>
            <h5 class="mt-3 text-muted">Aucune demande trouvée</h5>
        </div>
    @endif
@else
    <div class="content-card p-5 text-center">
        <i class="bi bi-upc-scan" style="font-size: 64px; color: #9CA3AF;"></i>
        <h5 class="mt-3 text-muted">Entrez une référence pour commencer</h5>
    </div>
@endif

<!-- ═══════════════════════════════════════════════════════════ -->
<!-- MODALE DÉTAILS PAIEMENT                                     -->
<!-- ═══════════════════════════════════════════════════════════ -->
<div class="modal fade" id="modalDetailsPaiement" tabindex="-1" aria-labelledby="modalDetailsLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold" id="modalDetailsLabel">Détails du Paiement</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                
                <!-- Informations Demandeur / Concerné -->
                <div class="row mb-4">
                    <div class="col-md-6">
                        <h6 class="fw-bold text-primary mb-2"><i class="bi bi-person"></i> Demandeur</h6>
                        <table class="table table-sm table-borderless">
                            <tr><td width="120"><strong>Nom :</strong></td><td id="md_nom_demandeur"></td></tr>
                            <tr><td><strong>Contact :</strong></td><td id="md_contact_demandeur"></td></tr>
                            <tr><td><strong>Adresse :</strong></td><td id="md_adresse_demandeur"></td></tr>
                        </table>
                    </div>
                    <div class="col-md-6">
                        <h6 class="fw-bold text-primary mb-2"><i class="bi bi-people"></i> Concerné</h6>
                        <table class="table table-sm table-borderless">
                            <tr><td width="120"><strong>Nom :</strong></td><td id="md_nom_concerne"></td></tr>
                            <tr><td><strong>Lieu naiss. :</strong></td><td id="md_lieu_concerne"></td></tr>
                            <tr><td><strong>Date naiss. :</strong></td><td id="md_date_concerne"></td></tr>
                        </table>
                    </div>
                </div>

                <!-- Infos Paiement -->
                <div class="row mb-4">
                    <div class="col-md-4">
                        <strong>Référence Demande :</strong><br>
                        <span id="md_reference" class="badge bg-secondary fs-6 mt-1"></span>
                    </div>
                    <div class="col-md-4">
                        <strong>Nombre d'actes :</strong><br>
                        <span id="md_nb_actes" class="fs-6 mt-1"></span>
                    </div>
                    <div class="col-md-4">
                        <strong>Montant Total :</strong><br>
                        <span id="md_montant" class="text-success fw-bold fs-5"></span> Ar
                    </div>
                </div>

                <!-- Détails Mobile Money -->
                <div class="p-3 bg-light rounded border mb-3">
                    <h6 class="fw-bold mb-3"><i class="bi bi-phone"></i> Détails Mobile Money</h6>
                    <table class="table table-sm table-borderless mb-0">
                        <tr><td width="150"><strong>Opérateur :</strong></td><td id="md_operateur"></td></tr>
                        <tr><td><strong>Téléphone Payeur :</strong></td><td id="md_telephone"></td></tr>
                        <tr><td><strong>Réf. Transaction :</strong></td><td id="md_ref_transaction" class="fw-bold text-danger"></td></tr>
                    </table>
                </div>

            </div>
            <div class="modal-footer bg-light d-flex justify-content-between">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Fermer</button>
                <div>
                    <form id="form_rejeter" method="POST" class="d-inline" onsubmit="return confirm('Confirmer le rejet de ce paiement ?');">
                        @csrf
                        <input type="hidden" name="motif_rejet" id="md_motif_rejet">
                        <button type="submit" class="btn btn-danger me-2" onclick="demanderMotifRejetModale()">Rejeter</button>
                    </form>
                    <form id="form_valider" method="POST" class="d-inline" onsubmit="return confirm('Confirmer la validation du paiement ?');">
                        @csrf
                        <button type="submit" class="btn btn-success">Valider le paiement</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
function demanderMotifRejet(id) {
    var motif = prompt("Veuillez saisir le motif du rejet :");
    if (motif !== null && motif.trim() !== "") {
        document.getElementById('motif_' + id).value = motif;
        document.getElementById('motif_' + id).closest('form').submit();
    }
}

function ouvrirDetailsPaiement(reference, nomDemandeur, contact, adresse, nomConcerne, lieu, dateNaiss, nbActes, montant, operateur, telephone, refTransaction, urlValider, urlRejeter) {
    document.getElementById('md_reference').textContent = reference;
    document.getElementById('md_nom_demandeur').textContent = nomDemandeur;
    document.getElementById('md_contact_demandeur').textContent = contact;
    document.getElementById('md_adresse_demandeur').textContent = adresse;
    document.getElementById('md_nom_concerne').textContent = nomConcerne;
    document.getElementById('md_lieu_concerne').textContent = lieu;
    document.getElementById('md_date_concerne').textContent = dateNaiss;
    document.getElementById('md_nb_actes').textContent = nbActes;
    document.getElementById('md_montant').textContent = montant;
    document.getElementById('md_telephone').textContent = telephone;
    document.getElementById('md_ref_transaction').textContent = refTransaction;

    let operateurTexte = operateur ? operateur.charAt(0).toUpperCase() + operateur.slice(1) : 'Inconnu';
    document.getElementById('md_operateur').innerHTML = `<span class="badge bg-primary">${operateurTexte} Money</span>`;

    document.getElementById('form_valider').action = urlValider;
    document.getElementById('form_rejeter').action = urlRejeter;

    var modal = new bootstrap.Modal(document.getElementById('modalDetailsPaiement'));
    modal.show();
}

function demanderMotifRejetModale() {
    var motif = prompt("Veuillez saisir le motif du rejet :");
    if (motif !== null && motif.trim() !== "") {
        document.getElementById('md_motif_rejet').value = motif;
    } else {
        event.preventDefault();
    }
}
</script>

@endsection