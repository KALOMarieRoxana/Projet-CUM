@extends('layouts.admin')

@section('title', 'Paiement des demandes')

@section('content')

<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h4 class="mb-0 fw-bold">Paiement des demandes</h4>
        <small class="text-muted">Gestion des encaissements et vérifications</small>
    </div>
    <nav>
        <span class="text-muted">Maison</span> &gt; <span>Super Admin</span> &gt; <span>Paiement</span>
    </nav>
</div>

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

<div class="row g-3 mb-4">
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#eef2ff;color:#4f46e5;"><i class="bi bi-file-earmark-text fs-4"></i></div>
            <div><h3 class="fw-bold mb-0">{{ $stats['total'] }}</h3><p class="text-muted small mb-0">Demandes acceptées</p></div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#ecfdf5;color:#059669;"><i class="bi bi-check-circle fs-4"></i></div>
            <div><h3 class="fw-bold mb-0">{{ $stats['paye'] }}</h3><p class="text-muted small mb-0">Payées</p></div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#fef2f2;color:#dc2626;"><i class="bi bi-x-circle fs-4"></i></div>
            <div><h3 class="fw-bold mb-0">{{ $stats['non_paye'] }}</h3><p class="text-muted small mb-0">Non payées</p></div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="stat-card">
            <div class="stat-icon" style="background:#fef3c7;color:#d97706;"><i class="bi bi-hourglass-split fs-4"></i></div>
            <div><h3 class="fw-bold mb-0">{{ $stats['en_attente_verification'] ?? 0 }}</h3><p class="text-muted small mb-0">En attente (En ligne)</p></div>
        </div>
    </div>
</div>

@if(isset($paiementsEnLigne) && $paiementsEnLigne->count() > 0)
<div class="mb-4">
    <h6 class="fw-bold mb-3" style="color: #374151;">Paiements Mobile Money en attente</h6>
    <div class="d-flex flex-column gap-2">
        @foreach($paiementsEnLigne as $demande)
            <div class="card border-0 shadow-sm" style="border-radius: 10px;">
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div class="d-flex align-items-center gap-2">
                            <strong class="text-dark" style="font-size: 15px;">{{ $demande->reference }}</strong>
                            <span class="badge rounded-pill" style="background-color: #D1FAE5; color: #065F46; font-weight: 500;">Acceptée</span>
                            <span class="text-muted" style="font-size: 13px;">{{ $demande->created_at->format('d/m/Y') }}</span>
                        </div>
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
                                    '{{ route('super-admin.paiements.valider-en-ligne', $demande->id_demande) }}',
                                    '{{ route('super-admin.paiements.rejeter-en-ligne', $demande->id_demande) }}'
                                )">
                            <i class="bi bi-eye"></i> Détails
                        </button>
                    </div>
                    <div class="d-flex flex-wrap gap-4 text-muted" style="font-size: 13px;">
                        <div><span class="fw-semibold text-dark">Demandeur :</span> {{ $demande->demandeur_prenom }} {{ $demande->demandeur_nom }}</div>
                        <div><span class="fw-semibold text-dark">Concerné :</span> {{ $demande->personne_prenom }} {{ $demande->personne_nom }}</div>
                        <div><span class="fw-semibold text-dark">Total actes :</span> {{ $demande->nombre_actes }}</div>
                        <div><span class="fw-semibold text-dark">Total :</span> <span class="fw-bold" style="color: #4F46E5;">{{ number_format($demande->prix_total, 0, ',', ' ') }} Ar</span></div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-file-earmark-text"></i>
                            <span style="font-size: 13px;">{{ $demande->demandeActes->first()->typeActe->nom ?? 'Acte' }}</span>
                            <span class="badge bg-warning text-dark" style="font-size: 11px;">x {{ $demande->nombre_actes }}</span>
                        </div>
                        <div class="d-flex align-items-center gap-3">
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
                            <div>
                                <form action="{{ route('super-admin.paiements.valider-en-ligne', $demande->id_demande) }}" method="POST" class="d-inline">
                                    @csrf
                                    <button type="submit" class="btn btn-sm btn-success" onclick="return confirm('Confirmer ?')">Valider</button>
                                </form>
                                <form action="{{ route('super-admin.paiements.rejeter-en-ligne', $demande->id_demande) }}" method="POST" class="d-inline">
                                    @csrf
                                    <input type="hidden" name="motif_rejet" id="motif_{{ $demande->id_demande }}">
                                    <button type="button" class="btn btn-sm btn-outline-danger" onclick="demanderMotifRejet({{ $demande->id_demande }})">Rejeter</button>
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

<div class="content-card p-4 mb-4 mt-4">
    <h5 class="fw-bold mb-3"><i class="bi bi-search text-primary"></i> Rechercher une demande pour encaissement (espèces)</h5>
    <form method="GET" action="{{ route('super-admin.paiements.index') }}">
        <div class="d-flex justify-content-between gap-3 flex-wrap">
            <input type="text" name="reference" class="form-control" placeholder="Entrez la référence..." value="{{ $reference }}" style="max-width: 500px;">
            <button type="submit" class="btn btn-primary"><i class="bi bi-search"></i> Rechercher</button>
        </div>
    </form>
</div>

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
                        <span class="text-warning fw-bold"><i class="bi bi-info-circle"></i> En attente de vérification</span>
                    @else
                        <form action="{{ route('super-admin.paiements.marquer-paye', $demande->id_demande) }}" method="POST" class="d-inline">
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

<script>
function demanderMotifRejet(id) {
    var motif = prompt("Veuillez saisir le motif du rejet :");
    if (motif !== null && motif.trim() !== "") {
        document.getElementById('motif_' + id).value = motif;
        document.getElementById('motif_' + id).closest('form').submit();
    }
}
function ouvrirDetailsPaiement(id) {
    alert("Détails du paiement pour la demande #" + id);
}
</script>

@endsection