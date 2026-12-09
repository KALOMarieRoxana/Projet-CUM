import { useState, useEffect } from 'react';
import { Zap, Shield, CheckCircle, X, Timer, Clock } from 'lucide-react';
import api from '../api/axiosConfig';

export default function ModalEstimation({ demande, onClose, onStatutChange }) {
    const [tempsRestant, setTempsRestant] = useState('');
    const [progression, setProgression] = useState(0);
    const [estimationPrete, setEstimationPrete] = useState(false);
    const [statutChange, setStatutChange] = useState(false);
    const [nouveauStatut, setNouveauStatut] = useState(null);

    // ⏱️ Compte à rebours
    useEffect(() => {
        if (!demande) return;

        const calculer = () => {
            const maintenant = new Date();
            const dateEstimation = new Date(demande.date_estimation);
            const dateCreation = new Date(demande.created_at);
            
            const diffMs = dateEstimation - maintenant;
            const totalMs = dateEstimation - dateCreation;
            const ecouleMs = maintenant - dateCreation;

            const pourcentage = Math.min(100, Math.max(0, (ecouleMs / totalMs) * 100));
            setProgression(pourcentage);

            if (diffMs <= 0) {
                setEstimationPrete(true);
                setTempsRestant('00:00:00');
                return;
            }

            const jours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const heures = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            const secondes = Math.floor((diffMs % (1000 * 60)) / 1000);

            if (jours > 0) {
                setTempsRestant(`${jours}j ${String(heures).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}min`);
            } else {
                setTempsRestant(`${String(heures).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secondes).padStart(2, '0')}`);
            }
        };

        calculer();
        const interval = setInterval(calculer, 1000);
        return () => clearInterval(interval);
    }, [demande]);

    // 🔄 POLLING : On utilise fetch directement pour éviter que l'intercepteur Axios
    // ne déconnecte l'utilisateur si le serveur renvoie une erreur.
    useEffect(() => {
        if (!demande?.reference) return;

        const verifierStatut = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://127.0.0.1:8000/api/demandes/${demande.reference}/statut`, {
                    headers: {
                        'Accept': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    }
                });

                if (!res.ok) return; // silencieux si erreur

                const data = await res.json();
                
                if (data && data.statut && data.statut !== 'en_attente') {
                    setStatutChange(true);
                    setNouveauStatut(data.statut);
                    
                    setTimeout(() => {
                        if (onStatutChange) onStatutChange(data);
                        onClose(); // redirection gérée par le parent
                    }, 2000);
                }
            } catch (err) {
                // silencieux
            }
        };

        const interval = setInterval(verifierStatut, 10000);
        verifierStatut();
        return () => clearInterval(interval);
    }, [demande, onClose, onStatutChange]);

    if (!demande) return null;

    const isExpress = demande.service === 'express';
    const serviceLabel = isExpress ? 'Express' : 'Standard';
    const delaiHeures = demande.delai_heures || (isExpress ? 24 : 72);
    const couleurService = isExpress ? '#D97706' : '#4F46E5';
    const bgService = isExpress ? '#FEF3C7' : '#EEF2FF';

    // ✅ Message si le statut a changé
    if (statutChange) {
        const isAcceptee = nouveauStatut === 'acceptée';
        const couleurStatut = isAcceptee ? '#059669' : '#DC2626';
        const bgStatut = isAcceptee ? '#D1FAE5' : '#FEE2E2';
        
        return (
            <div style={{
                position: 'fixed', inset: 0,
                background: 'rgba(0,0,0,0.6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 3000, backdropFilter: 'blur(4px)'
            }}>
                <div style={{
                    background: '#FFF', borderRadius: 16,
                    width: '100%', maxWidth: 320, padding: 24,
                    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    textAlign: 'center',
                    animation: 'slideUp 0.3s ease-in-out'
                }}>
                    <div style={{
                        width: 60, height: 60, borderRadius: '50%',
                        background: bgStatut, color: couleurStatut,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px',
                        animation: 'pulse 1s infinite'
                    }}>
                        {isAcceptee ? <CheckCircle size={30} /> : <X size={30} />}
                    </div>

                    <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: couleurStatut }}>
                        {isAcceptee ? '✅ Acceptée !' : '❌ Refusée'}
                    </h2>

                    <p style={{ margin: '0 0 20px', fontSize: 12, color: '#6B7280', lineHeight: 1.5 }}>
                        {isAcceptee 
                            ? 'Votre demande a été traitée avec succès.'
                            : 'Votre demande a été refusée.'
                        }
                    </p>

                    <div style={{ width: '100%', height: 4, background: '#F3F4F6', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{
                            height: '100%', background: couleurStatut,
                            animation: 'progress 2s linear forwards', borderRadius: 2
                        }} />
                    </div>
                </div>

                <style>{`
                    @keyframes progress {
                        from { width: 0%; }
                        to { width: 100%; }
                    }
                `}</style>
            </div>
        );
    }

    // Modal normal
    return (
        <div style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 3000, backdropFilter: 'blur(4px)'
        }}>
            <div style={{
                background: '#FFF', borderRadius: 16,
                width: '100%', maxWidth: 380, padding: 20,
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                position: 'relative',
                animation: 'slideUp 0.3s ease-in-out'
            }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute', top: 12, right: 12,
                        background: 'rgba(0,0,0,0.05)', border: 'none', borderRadius: 6,
                        width: 28, height: 28, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                >
                    <X size={16} />
                </button>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                    <div style={{
                        width: 56, height: 56, borderRadius: '50%',
                        background: bgService, color: couleurService,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 12px',
                        animation: estimationPrete ? 'pulse 1s infinite' : 'none'
                    }}>
                        {estimationPrete ? <CheckCircle size={28} /> : (isExpress ? <Zap size={28} /> : <Shield size={28} />)}
                    </div>

                    <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#111827' }}>
                        {estimationPrete ? '✅ Terminée !' : 'Estimation...'}
                    </h2>

                    <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                        Demande <strong>{demande.reference}</strong>
                    </p>
                </div>

                {/* Badge Service */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: 6, padding: '8px 12px',
                    background: bgService, color: couleurService,
                    borderRadius: 8, marginBottom: 16,
                    fontWeight: 600, fontSize: 12
                }}>
                    {isExpress ? <Zap size={14} /> : <Shield size={14} />}
                    {serviceLabel} — Max {delaiHeures}h
                </div>

                {/* Progression */}
                <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 11, color: '#6B7280' }}>
                        <span>Progression</span>
                        <span style={{ fontWeight: 600, color: couleurService }}>{Math.round(progression)}%</span>
                    </div>

                    <div style={{ width: '100%', height: 8, background: '#F3F4F6', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{
                            width: `${progression}%`, height: '100%',
                            background: `linear-gradient(90deg, ${couleurService}, ${isExpress ? '#F59E0B' : '#8B5CF6'})`,
                            transition: 'width 1s linear', borderRadius: 4
                        }} />
                    </div>
                </div>

                {/* Compte à rebours */}
                <div style={{
                    textAlign: 'center', padding: 16,
                    background: estimationPrete ? '#D1FAE5' : '#F9FAFB',
                    borderRadius: 10, marginBottom: 16,
                    border: estimationPrete ? '2px solid #10B981' : 'none'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
                        {estimationPrete ? <CheckCircle size={16} color="#059669" /> : <Timer size={16} color={couleurService} />}
                        <span style={{ fontSize: 11, color: estimationPrete ? '#065F46' : '#6B7280', fontWeight: 500 }}>
                            {estimationPrete ? 'Disponible' : 'Temps restant'}
                        </span>
                    </div>

                    <div style={{
                        fontSize: estimationPrete ? 28 : 24,
                        fontWeight: 800,
                        color: estimationPrete ? '#059669' : couleurService,
                        fontFamily: 'monospace',
                        letterSpacing: 1
                    }}>
                        {estimationPrete ? '✓' : tempsRestant}
                    </div>

                    <div style={{ fontSize: 10, color: '#6B7280', marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', animation: 'pulse 1s infinite' }} />
                        En attente de validation
                    </div>
                </div>

                {/* Info */}
                <div style={{
                    padding: 12,
                    background: isExpress ? '#FEF3C7' : '#EFF6FF',
                    border: `1px solid ${isExpress ? '#FDE68A' : '#BFDBFE'}`,
                    borderRadius: 8, marginBottom: 16
                }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <Clock size={16} color={isExpress ? '#D97706' : '#2563EB'} style={{ flexShrink: 0, marginTop: 2 }} />
                        <div style={{ fontSize: 11, color: isExpress ? '#92400E' : '#1E40AF', lineHeight: 1.5 }}>
                            <strong>{isExpress ? '⚡ Express' : '🛡 Standard'}</strong><br />
                            Délai max de <strong>{delaiHeures}h</strong>.<br />
                            <em style={{ fontSize: 10 }}>Fermeture auto si traité.</em>
                        </div>
                    </div>
                </div>

                {/* Bouton */}
                <button
                    onClick={onClose}
                    style={{
                        width: '100%', padding: '10px',
                        borderRadius: 8, border: 'none',
                        background: `linear-gradient(135deg, ${couleurService}, ${isExpress ? '#F59E0B' : '#8B5CF6'})`,
                        color: '#FFF', fontSize: 13, fontWeight: 600, cursor: 'pointer'
                    }}
                >
                    Fermer
                </button>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.8; }
                }
            `}</style>
        </div>
    );
}