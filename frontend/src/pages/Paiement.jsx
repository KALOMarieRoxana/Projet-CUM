import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import api from '../api/axiosConfig';
import {
  ArrowLeft, UserCircle, FileText, Send, CheckCircle, AlertCircle
} from 'lucide-react';

// ✅ Importation des logos et icônes
import logoOrange from '../assets/image/orange.png';
import logoAirtel from '../assets/image/airtel.png';
import logoYas from '../assets/image/yas.png';
import iconEspeces from '../assets/image/especes.png';
import iconMobileMoney from '../assets/image/mobile_money.png';

const NUMEROS = {
  orange: process.env.REACT_APP_ORANGE_NUMERO || '032 12 345 67',
  yas:    process.env.REACT_APP_YAS_NUMERO    || '034 12 345 67',
  airtel: process.env.REACT_APP_AIRTEL_NUMERO || '033 12 345 67',
};

const LABELS_OPERATEUR = {
  orange: 'Orange Money',
  yas:    'Yas',
  airtel: 'Airtel Money',
};

const LOGOS_OPERATEUR = {
  orange: logoOrange,
  yas:    logoYas,
  airtel: logoAirtel,
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid #E5E7EB',
  fontSize: 14,
  color: '#111827',
  background: '#FFFFFF',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: 13,
  fontWeight: 500,
  color: '#374151',
  display: 'block',
  marginBottom: 6,
};

export default function Paiement() {
  const { idDemande } = useParams();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const { colors } = useTheme();

  const [demande, setDemande] = useState(null);
  const [chargementPage, setChargementPage] = useState(true);
  const [erreurPage, setErreurPage] = useState('');

  const [methode, setMethode] = useState('espece');
  const [operateur, setOperateur] = useState(null);
  const [telephone, setTelephone] = useState('');
  const [reference, setReference] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [succes, setSucces] = useState(false);

  useEffect(() => {
    if (!utilisateur) { navigate('/connexion'); return; }

    let annule = false;
    (async () => {
      try {
        setChargementPage(true);
        setErreurPage('');

        let d = null;
        try {
          const r = await api.get(`/demandes/${idDemande}`);
          d = r.data.demande || r.data;
        } catch (e1) {
          if (e1.response?.status === 404) {
            const r2 = await api.get('/mes-demandes');
            const liste = r2.data.demandes || r2.data;
            d = liste.find(x => String(x.id_demande) === String(idDemande));
          } else {
            throw e1;
          }
        }

        if (!d) throw new Error('Demande introuvable.');
        if (!annule) setDemande(d);
      } catch (e) {
        if (!annule) {
          setErreurPage(
            e.response?.data?.message || e.message || 'Impossible de charger la demande.'
          );
        }
      } finally {
        if (!annule) setChargementPage(false);
      }
    })();
    return () => { annule = true; };
  }, [idDemande, utilisateur, navigate]);

  if (!utilisateur) return null;

  if (chargementPage) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary }}>
        Chargement de la demande…
      </div>
    );
  }

  if (erreurPage || !demande) {
    return (
      <div style={{ padding: 40, maxWidth: 800, margin: '0 auto' }}>
        <div style={{
          background: '#FEE2E2', color: '#991B1B', padding: 16,
          borderRadius: 10, border: '1px solid #FCA5A5',
        }}>
          {erreurPage || 'Demande introuvable.'}
        </div>
        <Link to="/tableau-de-bord" style={{ display: 'inline-block', marginTop: 16, color: colors.primary }}>
          ← Retour au tableau de bord
        </Link>
      </div>
    );
  }

  const actes = demande.demande_actes || demande.demandeActes || [];
  const totalPrix = actes.reduce(
    (s, a) => s + parseFloat(a.prix_unitaire || 0) * (a.quantite || 1),
    0
  ) || demande.prix_total || demande.prix || 0;

  const getNomTypeActe = (acte) => {
    if (!acte) return 'Acte';
    const LABELS = {
      naissance: 'Acte de naissance', mariage: 'Acte de mariage',
      deces: 'Acte de décès', divorce: 'Acte de divorce', divorces: 'Acte de divorce',
    };
    if (acte.typeActe) return acte.typeActe.nom || LABELS[acte.typeActe.type_acte] || acte.typeActe.type_acte;
    if (typeof acte.type_acte === 'string') return LABELS[acte.type_acte] || acte.type_acte;
    if (acte.type_acte?.nom) return acte.type_acte.nom;
    return 'Acte';
  };

  const getNomSupplement = (acte) => {
    if (!acte) return null;
    if (acte.supplement) return acte.supplement.nom || acte.supplement.libelle || null;
    return acte.supplement_nom || acte.supplement_libelle || null;
  };

  const choisirEspeces = async () => {
    setErreur('');
    try {
      setChargement(true);
      await api.post('/paiements/especes', { id_demande: demande.id_demande });
      setSucces(true);
      setTimeout(() => navigate('/tableau-de-bord'), 1500);
    } catch (e) {
      setErreur(e.response?.data?.message || "Erreur lors de l'enregistrement.");
    } finally {
      setChargement(false);
    }
  };

  // ✅ FONCTION AVEC DÉBOGAGE
  const soumettreMobileMoney = async (e) => {
    e.preventDefault();
    
    // --- DÉBOGAGE ---
    alert("1. Bouton cliqué !");
    console.log("1. Bouton cliqué !");
    console.log("Téléphone:", telephone);
    console.log("Référence:", reference);
    console.log("Opérateur:", operateur);
    console.log("ID Demande:", demande?.id_demande);
    // ----------------

    setErreur('');
    if (!telephone.trim() || !reference.trim()) {
      setErreur('Veuillez renseigner votre téléphone et la référence reçue par SMS.');
      alert("2. Erreur : Champ vide !");
      return;
    }
    
    try {
      setChargement(true);
      alert("3. Envoi à l'API...");
      
      const res = await api.post('/paiements/mobile-money', {
        id_demande: demande.id_demande,
        operateur,
        telephone_payeur: telephone.trim(),
        reference_transaction: reference.trim(),
      });
      
      alert("4. Succès ! Code HTTP : " + res.status);
      setSucces(true);
      setTimeout(() => navigate('/tableau-de-bord'), 1500);
    } catch (e) {
      const msg = e.response?.data?.message || e.message;
      alert("5. Erreur API : " + msg);
      setErreur(msg || "Erreur lors de l'envoi de la référence.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: colors.bg, color: colors.text, fontFamily: 'Inter, sans-serif', padding: '32px 16px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        <button
          onClick={() => navigate('/tableau-de-bord')}
          style={{
            background: 'transparent', border: 'none', color: colors.textSecondary,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 13, marginBottom: 18, padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Retour au tableau de bord
        </button>

        <h1 style={{ margin: '0 0 20px', fontSize: 22, fontWeight: 700, color: colors.text }}>
          Paiement de la demande {demande.reference || `DEM-${demande.id_demande}`}
        </h1>

        {/* ====== 1. FORMULAIRE EN 2 COLONNES ====== */}
        <div style={{
          background: colors.card, border: `1px solid ${colors.cardBorder}`,
          borderRadius: 14, padding: 24, marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, color: '#4F46E5' }}>
            <UserCircle size={18} />
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#374151' }}>
              Informations
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#4F46E5', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid #E5E7EB' }}>
                Demandeur
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Nom</label>
                <input style={inputStyle} value={demande.demandeur_nom || ''} readOnly />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Prénom</label>
                <input style={inputStyle} value={demande.demandeur_prenom || ''} readOnly />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Adresse</label>
                <input style={inputStyle} value={demande.demandeur_adresse || demande.adresse || ''} readOnly />
              </div>
              <div>
                <label style={labelStyle}>Contact</label>
                <input style={inputStyle} value={demande.demandeur_contact || demande.contact || ''} readOnly />
              </div>
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#4F46E5', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid #E5E7EB' }}>
                Personne concernée
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Nom</label>
                <input style={inputStyle} value={demande.personne_nom || ''} readOnly />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Prénom</label>
                <input style={inputStyle} value={demande.personne_prenom || ''} readOnly />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div>
                  <label style={labelStyle}>Lieu de naissance</label>
                  <input style={inputStyle} value={demande.personne_lieu_naissance || demande.lieu_naissance || ''} readOnly />
                </div>
                <div>
                  <label style={labelStyle}>Date de naissance</label>
                  <input
                    style={inputStyle}
                    value={
                      demande.personne_date_naissance
                        ? new Date(demande.personne_date_naissance).toLocaleDateString('fr-FR')
                        : demande.date_naissance
                        ? new Date(demande.date_naissance).toLocaleDateString('fr-FR')
                        : ''
                    }
                    readOnly
                  />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Numéro d'acte (Optionnel)</label>
                <input style={inputStyle} value={demande.personne_numero_acte || demande.numero_acte || ''} readOnly />
              </div>
            </div>
          </div>
        </div>

        {/* ====== 2. ACTES DEMANDÉS ====== */}
        <div style={{
          background: colors.card, border: `1px solid ${colors.cardBorder}`,
          borderRadius: 14, padding: 24, marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#4F46E5' }}>
            <FileText size={18} />
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#374151' }}>
              Actes demandés
            </h2>
          </div>

          {actes.length === 0 ? (
            <div style={{ fontSize: 13, color: colors.textSecondary }}>Aucun acte enregistré.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {actes.map((a, idx) => {
                const nomType = getNomTypeActe(a);
                const nomSupp = getNomSupplement(a);
                const langue = a.langue ? `(${a.langue.toUpperCase()})` : '';
                const pu = parseFloat(a.prix_unitaire || 0);
                const q = a.quantite || 1;
                return (
                  <div key={idx} style={{
                    display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
                    padding: '12px 16px', background: '#F9FAFB',
                    borderRadius: 8, fontSize: 13, border: '1px solid #E5E7EB',
                  }}>
                    <span style={{ fontWeight: 600, color: '#111827' }}>📄 {nomType}</span>
                    {nomSupp && <span style={{ color: '#4F46E5', fontWeight: 600 }}>+ {nomSupp}</span>}
                    {langue && <span style={{ color: '#6B7280' }}>{langue}</span>}
                    <span style={{ marginLeft: 'auto', color: '#6B7280' }}>
                      {q} × {new Intl.NumberFormat('fr-FR').format(pu)} Ar
                    </span>
                    <span style={{ fontWeight: 700, color: colors.primary, minWidth: 100, textAlign: 'right' }}>
                      {new Intl.NumberFormat('fr-FR').format(pu * q)} Ar
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ====== 3. MONTANT ====== */}
        <div style={{
          background: '#F9FAFB', border: '1px solid #E5E7EB',
          borderRadius: 14, padding: '20px 24px', marginBottom: 24,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontSize: 15, color: '#374151', fontWeight: 600 }}>
            Total à payer
          </span>
          <span style={{ fontSize: 24, fontWeight: 700, color: colors.primary }}>
            {new Intl.NumberFormat('fr-FR').format(totalPrix)} Ar
          </span>
        </div>

        {/* ====== MESSAGES ====== */}
        {erreur && (
          <div style={{
            background: '#FEE2E2', color: '#991B1B', padding: '12px 16px',
            borderRadius: 10, marginBottom: 18, fontSize: 13,
            border: '1px solid #FCA5A5', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <AlertCircle size={16} /> {erreur}
          </div>
        )}

        {succes && (
          <div style={{
            background: '#D1FAE5', color: '#065F46', padding: '14px 16px',
            borderRadius: 10, marginBottom: 18, fontSize: 13, fontWeight: 600,
            border: '1px solid #10B981', display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <CheckCircle size={18} />
            Paiement enregistré — en attente de vérification par l'administration.
          </div>
        )}

        {/* ====== 4. CHOIX PAIEMENT ====== */}
        {!succes && (
          <div style={{
            background: colors.card, border: `1px solid ${colors.cardBorder}`,
            borderRadius: 14, padding: 24,
          }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 20, color: '#374151' }}>
              Méthode de paiement
            </div>

            {/* ✅ BOUTONS AGRANDIS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              
              {/* Bouton Espèces */}
              <button
                type="button"
                onClick={() => { setMethode('espece'); setOperateur(null); }}
                style={{
                  padding: '24px 16px', 
                  height: 110,
                  borderRadius: 12, 
                  cursor: 'pointer',
                  border: `2px solid ${methode === 'espece' ? '#059669' : '#E5E7EB'}`,
                  background: methode === 'espece' ? '#D1FAE5' : '#fff',
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center', 
                  justifyContent: 'center',
                  gap: 12,
                  transition: 'all 0.2s'
                }}
              >
                <img src={iconEspeces} alt="Espèces" style={{ height: 40, objectFit: 'contain' }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
                  Espèces <span style={{ fontSize: 12, fontWeight: 500, color: '#6B7280' }}>(défaut)</span>
                </span>
              </button>

              {/* Bouton Mobile Money */}
              <button
                type="button"
                onClick={() => setMethode('mobile_money')}
                style={{
                  padding: '24px 16px', 
                  height: 110,
                  borderRadius: 12, 
                  cursor: 'pointer',
                  border: `2px solid ${methode === 'mobile_money' ? '#F59E0B' : '#E5E7EB'}`,
                  background: methode === 'mobile_money' ? '#FEF3C7' : '#fff',
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center', 
                  justifyContent: 'center',
                  gap: 12,
                  transition: 'all 0.2s'
                }}
              >
                <img src={iconMobileMoney} alt="Mobile Money" style={{ height: 40, objectFit: 'contain' }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
                  Mobile Money
                </span>
              </button>

            </div>

            {methode === 'espece' && (
              <button
                type="button"
                onClick={choisirEspeces}
                disabled={chargement}
                style={{
                  width: '100%', padding: 16, background: '#059669',
                  color: '#fff', border: 'none', borderRadius: 10,
                  cursor: chargement ? 'not-allowed' : 'pointer',
                  fontWeight: 700, fontSize: 16,
                }}
              >
                {chargement ? 'Enregistrement…' : 'Confirmer — je paierai au guichet'}
              </button>
            )}

            {methode === 'mobile_money' && (
              <>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: '#374151' }}>
                  Choisissez votre opérateur
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {['orange', 'yas', 'airtel'].map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setOperateur(op)}
                      style={{
                        padding: '12px', 
                        borderRadius: 10, 
                        cursor: 'pointer',
                        border: `2px solid ${operateur === op ? '#3B82F6' : '#E5E7EB'}`,
                        background: operateur === op ? '#EFF6FF' : '#fff',
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        gap: 8,
                        height: 100,
                      }}
                    >
                      <img 
                        src={LOGOS_OPERATEUR[op]} 
                        alt={LABELS_OPERATEUR[op]} 
                        style={{ height: 45, objectFit: 'contain' }} 
                      />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{LABELS_OPERATEUR[op]}</span>
                    </button>
                  ))}
                </div>

                {operateur && (
                  <form onSubmit={soumettreMobileMoney} style={{ marginTop: 24 }}>
                    <div style={{ fontSize: 14, color: '#374151', marginBottom: 6 }}>
                      Envoyez <strong>{new Intl.NumberFormat('fr-FR').format(totalPrix)} Ar</strong> au numéro :
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 12 }}>
                      {NUMEROS[operateur]}
                    </div>
                    <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 18 }}>
                      Effectuez le transfert depuis votre téléphone. Un SMS vous donnera une référence — saisissez-la ci-dessous.
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={labelStyle}>Votre numéro de téléphone</label>
                      <input
                        value={telephone}
                        onChange={(e) => setTelephone(e.target.value)}
                        placeholder="0321234567"
                        style={inputStyle}
                      />
                    </div>

                    <div style={{ marginBottom: 20 }}>
                      <label style={labelStyle}>Référence reçue par SMS</label>
                      <input
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                        placeholder="Ex : MP2604123456789"
                        style={{ ...inputStyle, fontFamily: 'monospace' }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={chargement}
                      style={{
                        width: '100%', padding: 16, borderRadius: 10, border: 'none',
                        background: chargement ? '#9CA3AF' : '#3B82F6',
                        color: '#fff', cursor: chargement ? 'not-allowed' : 'pointer',
                        fontWeight: 700, fontSize: 16,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      }}
                    >
                      <Send size={18} />
                      {chargement ? 'Envoi…' : 'Envoyer la vérification du paiement'}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}