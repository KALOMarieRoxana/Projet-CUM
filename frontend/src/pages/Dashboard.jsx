import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDashboardData } from '../context/DashboardDataContext';
import { useTheme } from '../theme/ThemeContext';
import ThemeSwitcher from '../components/ThemeSwitcher';
import NotificationBell from '../components/NotificationBell';
import api from '../api/axiosConfig';
import {
  FileText, Clock, CheckCircle, XCircle, LogOut, Plus,
  Phone, MapPin, Mail, Bell, ChevronRight,
  Zap, Shield, AlertCircle, Home, ChevronDown,
  UserCircle, Award, Key, X, Eye, EyeOff, Download, BarChart3
} from 'lucide-react';
import logo from '../assets/image/logo.png';

const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export default function Dashboard() {
  const { utilisateur, deconnecter } = useAuth();
  const { colors } = useTheme();
  const navigate = useNavigate();

  const {
    profilDetaille,
    mesDemandes,
    typesActes,
    chargement,
    erreur,
    dernierEvenement,
    compteurNotifications,
    viderDernierEvenement,
  } = useDashboardData();

  const [menuProfilOuvert, setMenuProfilOuvert] = useState(false);
  const [modalCompteOuvert, setModalCompteOuvert] = useState(false);
  const [modalChangerMdpOuvert, setModalChangerMdpOuvert] = useState(false);
  const [ancienMotDePasse, setAncienMotDePasse] = useState('');
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
  const [confirmerMotDePasse, setConfirmerMotDePasse] = useState('');
  const [afficherAncienMdp, setAfficherAncienMdp] = useState(false);
  const [afficherNouveauMdp, setAfficherNouveauMdp] = useState(false);
  const [afficherConfirmerMdp, setAfficherConfirmerMdp] = useState(false);
  const [erreurMdp, setErreurMdp] = useState('');
  const [succesMdp, setSuccesMdp] = useState('');
  const [chargementMdp, setChargementMdp] = useState(false);

  const [notificationRecente, setNotificationRecente] = useState(null);

  const menuRef = useRef(null);
  const modalRef = useRef(null);

  const COULEURS_STATUT = {
    'en_attente': { bg: '#FEF3C7', texte: '#92400E', border: '#F59E0B', icon: Clock },
    'acceptée':   { bg: '#D1FAE5', texte: '#065F46', border: '#10B981', icon: CheckCircle },
    'refusée':    { bg: '#FEE2E2', texte: '#991B1B', border: '#EF4444', icon: XCircle },
  };

  const LABELS_TYPE = {
    naissance: 'Acte de naissance',
    mariage: 'Acte de mariage',
    deces: 'Acte de décès',
    divorce: 'Acte de divorce',
    divorces: 'Acte de divorce',
  };

  const getNomTypeActe = (acte) => {
    if (!acte) return 'Acte';
    if (acte.typeActe) {
      return acte.typeActe.nom
        || LABELS_TYPE[acte.typeActe.type_acte]
        || acte.typeActe.type_acte
        || 'Acte';
    }
    if (acte.type_acte && typeof acte.type_acte === 'object') {
      return acte.type_acte.nom
        || LABELS_TYPE[acte.type_acte.type_acte]
        || acte.type_acte.type_acte
        || 'Acte';
    }
    if (typeof acte.type_acte === 'string' && acte.type_acte) {
      return LABELS_TYPE[acte.type_acte] || acte.type_acte;
    }
    if (acte.typeActeRelation) {
      return acte.typeActeRelation.nom
        || LABELS_TYPE[acte.typeActeRelation.type_acte]
        || acte.typeActeRelation.type_acte
        || 'Acte';
    }
    if (acte.type_acte_id) {
      const typeObj = typesActes.find(t => t.id === acte.type_acte_id);
      if (typeObj) {
        return typeObj.nom || LABELS_TYPE[typeObj.type_acte] || typeObj.type_acte;
      }
    }
    return 'Acte';
  };

  const getNomSupplement = (acte) => {
    if (!acte) return null;
    if (acte.supplement) {
      return acte.supplement.nom
        || acte.supplement.libelle
        || acte.supplement.description
        || null;
    }
    if (acte.supplement_nom) return acte.supplement_nom;
    if (acte.supplement_libelle) return acte.supplement_libelle;
    return null;
  };

  useEffect(() => {
    if (!utilisateur) { navigate('/connexion'); }
  }, [utilisateur, navigate]);

  useEffect(() => {
    if (!dernierEvenement) return;
    setNotificationRecente(dernierEvenement);
    const t = setTimeout(() => {
      setNotificationRecente(null);
      viderDernierEvenement();
    }, 6000);
    return () => clearTimeout(t);
  }, [dernierEvenement, viderDernierEvenement]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuProfilOuvert(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const gererDeconnexion = () => {
    deconnecter();
    navigate('/connexion');
    setMenuProfilOuvert(false);
  };

  const toggleMenuProfil = () => setMenuProfilOuvert(!menuProfilOuvert);

  const ouvrirModalCompte = () => {
    setModalCompteOuvert(true);
    setMenuProfilOuvert(false);
  };

  const fermerModalCompte = () => setModalCompteOuvert(false);

  const ouvrirModalChangerMdp = () => {
    setModalChangerMdpOuvert(true);
    setModalCompteOuvert(false);
    setAncienMotDePasse('');
    setNouveauMotDePasse('');
    setConfirmerMotDePasse('');
    setErreurMdp('');
    setSuccesMdp('');
  };

  const fermerModalChangerMdp = () => {
    setModalChangerMdpOuvert(false);
    setAncienMotDePasse('');
    setNouveauMotDePasse('');
    setConfirmerMotDePasse('');
    setErreurMdp('');
    setSuccesMdp('');
  };

  const ouvrirPaiement = (demande) => {
    navigate(`/paiement/${demande.id_demande}`);
  };

  // ✅ FONCTION POUR TÉLÉCHARGER LE REÇU (Utilise Axios pour envoyer le Token)
  const telechargerRecu = async (idDemande, reference) => {
    try {
      const response = await api.get(`/demandes/${idDemande}/recu`, {
        responseType: 'blob', // Important pour récupérer un fichier binaire (PDF)
      });
      
      // Créer un lien temporaire pour déclencher le téléchargement
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Recu_Paiement_${reference}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Erreur lors du téléchargement", error);
      alert("Impossible de télécharger le reçu. Assurez-vous que le paiement est validé.");
    }
  };

  const handleChangerMotDePasse = async (e) => {
    e.preventDefault();
    setErreurMdp('');
    setSuccesMdp('');

    if (!ancienMotDePasse || !nouveauMotDePasse || !confirmerMotDePasse) {
      setErreurMdp('Tous les champs sont obligatoires.');
      return;
    }
    if (nouveauMotDePasse.length < 6) {
      setErreurMdp('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (nouveauMotDePasse !== confirmerMotDePasse) {
      setErreurMdp('Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      setChargementMdp(true);
      await api.put('/auth/changer-mot-de-passe', {
        ancienMotDePasse: ancienMotDePasse,
        nouveauMotDePasse: nouveauMotDePasse,
        nouveauMotDePasse_confirmation: confirmerMotDePasse,
      });
      setSuccesMdp('Mot de passe changé avec succès !');
      setAncienMotDePasse('');
      setNouveauMotDePasse('');
      setConfirmerMotDePasse('');
      setTimeout(() => fermerModalChangerMdp(), 2000);
    } catch (err) {
      const message =
        typeof err.response?.data?.message === 'string'
          ? err.response.data.message
          : err.response?.data?.message?.nouveauMotDePasse?.[0]
          || err.response?.data?.message?.ancienMotDePasse?.[0]
          || 'Erreur lors du changement de mot de passe.';
      setErreurMdp(message);
    } finally {
      setChargementMdp(false);
    }
  };

  if (!utilisateur) return null;

  const totalDemandes = mesDemandes.length;
  const demandesAcceptees = mesDemandes.filter(d => d.statut === 'acceptée').length;
  const demandesEnAttente = mesDemandes.filter(d => d.statut === 'en_attente').length;
  const demandesRefusees = mesDemandes.filter(d => d.statut === 'refusée').length;
  const notifications = mesDemandes.filter(d =>
    d.statut === 'acceptée' && d.pdf_path && !d.notification_lue
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: colors.bg, color: colors.text, fontFamily: 'Inter, sans-serif' }}>

      {/* ===== SIDEBAR ===== */}
      <div style={{ width: 240, background: colors.sidebar, borderRight: `1px solid ${colors.sidebarBorder}`, display: 'flex', flexDirection: 'column', padding: '24px 0', position: 'fixed', height: '100vh', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div style={{ padding: '0 20px 24px', borderBottom: `1px solid ${colors.sidebarBorder}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={logo} alt="Logo" style={{ width: 40, height: 40, objectFit: 'contain' }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>Portail Citoyen</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>État Civil</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {[
            { icon: Home, label: 'Tableau de bord', actif: true, lien: '/tableau-de-bord' },
            { icon: FileText, label: 'Mes demandes', actif: false, lien: '/mes-demandes' },
            { icon: Plus, label: 'Nouvelle demande', actif: false, lien: '/nouvelle-demande' },
            { icon: BarChart3, label: 'Statistiques', actif: false, lien: '/statistiques' },
            { icon: Download, label: 'Mes téléchargements', actif: false, lien: '/mes-telechargements' },
          ].map(({ icon: Icon, label, actif, lien }) => (
            <Link key={label} to={lien} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                borderRadius: 8, marginBottom: 4,
                background: actif ? colors.primaryLight : 'transparent',
                color: actif ? colors.primary : colors.textSecondary,
                cursor: 'pointer', transition: 'all 0.2s',
                fontWeight: actif ? 600 : 400
              }}>
                <Icon size={16} />
                <span style={{ fontSize: 13 }}>{label}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: `1px solid ${colors.sidebarBorder}` }}>
          <button onClick={gererDeconnexion} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, border: 'none', background: 'transparent', color: colors.danger, cursor: 'pointer', fontSize: 13 }}>
            <LogOut size={16} />
            Se déconnecter
          </button>
        </div>
      </div>

      {/* ===== CONTENU PRINCIPAL ===== */}
      <div style={{ marginLeft: 240, flex: 1, padding: '32px 32px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>Bienvenue,</div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: colors.text }}>
              {profilDetaille?.prenom} {profilDetaille?.nom}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <NotificationBell key={compteurNotifications} />
            <ThemeSwitcher />

            <Link to="/nouvelle-demande" style={{ textDecoration: 'none' }}>
              <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10, border: 'none', background: colors.primaryGradient, color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                <Plus size={15} />
                Nouvelle demande
              </button>
            </Link>

            <div ref={menuRef} style={{ position: 'relative' }}>
              <div onClick={toggleMenuProfil} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px 6px 6px', borderRadius: 50, border: `1px solid ${colors.cardBorder}`, background: colors.card, cursor: 'pointer', boxShadow: menuProfilOuvert ? '0 4px 6px rgba(0,0,0,0.1)' : 'none' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: colors.primaryGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
                  {profilDetaille?.nom?.charAt(0)}{profilDetaille?.prenom?.charAt(0)}
                </div>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.text }}>
                  {profilDetaille?.prenom} {profilDetaille?.nom}
                </div>
                <ChevronDown size={14} color={colors.textSecondary} style={{ transform: menuProfilOuvert ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
              </div>

              {menuProfilOuvert && (
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 280, background: colors.card, borderRadius: 14, border: `1px solid ${colors.cardBorder}`, boxShadow: '0 10px 30px rgba(0,0,0,0.15)', overflow: 'hidden', zIndex: 1000 }}>
                  <div style={{ padding: '16px 20px', background: colors.primaryGradient, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff', border: '2px solid rgba(255,255,255,0.3)' }}>
                      {profilDetaille?.nom?.charAt(0)}{profilDetaille?.prenom?.charAt(0)}
                    </div>
                    <div style={{ color: '#fff', flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{profilDetaille?.prenom} {profilDetaille?.nom}</div>
                      <div style={{ fontSize: 11, opacity: 0.9 }}>{profilDetaille?.email}</div>
                    </div>
                  </div>

                  <div style={{ padding: '8px 12px' }}>
                    <button onClick={ouvrirModalCompte} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, border: 'none', background: 'transparent', color: colors.text, cursor: 'pointer', fontSize: 13 }} onMouseEnter={(e) => e.currentTarget.style.background = colors.input} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                      <UserCircle size={16} color={colors.primary} />
                      <span style={{ flex: 1, textAlign: 'left' }}>Mon compte</span>
                      <ChevronRight size={14} color={colors.textMuted} />
                    </button>

                    <button onClick={ouvrirModalChangerMdp} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, border: 'none', background: 'transparent', color: colors.text, cursor: 'pointer', fontSize: 13 }} onMouseEnter={(e) => e.currentTarget.style.background = colors.input} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                      <Key size={16} color="#D97706" />
                      <span style={{ flex: 1, textAlign: 'left' }}>Changer mot de passe</span>
                      <ChevronRight size={14} color={colors.textMuted} />
                    </button>

                    <div style={{ borderTop: `1px solid ${colors.cardBorder}`, marginTop: 4, paddingTop: 4 }}>
                      <button onClick={gererDeconnexion} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, border: 'none', background: 'transparent', color: colors.danger, cursor: 'pointer', fontSize: 13 }}>
                        <LogOut size={16} />
                        <span style={{ flex: 1, textAlign: 'left', fontWeight: 600 }}>Se déconnecter</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {erreur && (
          <div style={{ padding: '12px 16px', borderRadius: 10, background: '#FEE2E2', border: '1px solid #DC2626', color: '#991B1B', fontSize: 13, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={15} /> {erreur}
          </div>
        )}

        {notificationRecente && (
          <div
            style={{
              position: 'fixed', top: 24, right: 24, zIndex: 3000,
              padding: '14px 20px', borderRadius: 12,
              background: notificationRecente.type === 'success' ? '#D1FAE5' : '#FEE2E2',
              border: `1px solid ${notificationRecente.type === 'success' ? '#10B981' : '#EF4444'}`,
              color: notificationRecente.type === 'success' ? '#065F46' : '#991B1B',
              fontSize: 13, fontWeight: 600,
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
              display: 'flex', alignItems: 'center', gap: 10,
              animation: 'slideIn 0.3s ease-out', maxWidth: 400,
            }}
          >
            <Bell size={18} />
            <span style={{ flex: 1 }}>{notificationRecente.message}</span>
            <button
              onClick={() => { setNotificationRecente(null); viderDernierEvenement(); }}
              style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2 }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {notifications.length > 0 && (
          <div style={{ background: '#D1FAE5', border: '1px solid #10B981', borderRadius: 12, padding: 16, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#10B981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bell size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#065F46' }}>
                🎉 {notifications.length} demande(s) acceptée(s) !
              </div>
              <div style={{ fontSize: 12, color: '#047857' }}>
                Vos documents PDF sont prêts à être téléchargés.
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total demandes', valeur: totalDemandes, icon: FileText, couleur: colors.primary, bg: colors.primaryLight },
            { label: 'En attente', valeur: demandesEnAttente, icon: Clock, couleur: '#D97706', bg: 'rgba(245,158,11,0.1)' },
            { label: 'Acceptées', valeur: demandesAcceptees, icon: CheckCircle, couleur: '#059669', bg: 'rgba(16,185,129,0.1)' },
            { label: 'Refusées', valeur: demandesRefusees, icon: XCircle, couleur: '#DC2626', bg: 'rgba(239,68,68,0.1)' },
          ].map(({ label, valeur, icon: Icon, couleur, bg }) => (
            <div key={label} style={{ background: colors.card, borderRadius: 14, padding: '20px 22px', border: `1px solid ${colors.cardBorder}`, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8 }}>{label}</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: colors.text }}>{valeur}</div>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={18} color={couleur} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: colors.card, borderRadius: 14, border: `1px solid ${colors.cardBorder}`, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: 24 }}>
          <div style={{ padding: '20px 24px', borderBottom: `1px solid ${colors.cardBorder}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: colors.text }}>Mes demandes</h3>
            <Link to="/nouvelle-demande" style={{ fontSize: 12, color: colors.primary, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              Nouvelle <ChevronRight size={13} />
            </Link>
          </div>

          {chargement ? (
            <div style={{ padding: 24, textAlign: 'center', color: colors.textSecondary, fontSize: 13 }}>Chargement…</div>
          ) : mesDemandes.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <FileText size={32} color={colors.textMuted} style={{ marginBottom: 12 }} />
              <div style={{ color: colors.textSecondary, fontSize: 13 }}>Aucune demande pour le moment</div>
              <Link to="/nouvelle-demande" style={{ display: 'inline-block', marginTop: 12, padding: '8px 16px', borderRadius: 8, background: colors.primaryLight, color: colors.primary, textDecoration: 'none', fontSize: 13 }}>
                Créer une demande
              </Link>
            </div>
          ) : (
            <div>
              {mesDemandes.map((d, index) => {
                const config = COULEURS_STATUT[d.statut] || COULEURS_STATUT['en_attente'];
                const IconStatut = config.icon;

                const actes = d.demande_actes || d.demandeActes || [];
                const nbActes = actes.reduce((sum, a) => sum + (a.quantite || 1), 0);
                const totalPrix = actes.reduce((sum, a) => sum + (parseFloat(a.prix_unitaire || 0) * (a.quantite || 1)), 0);

                return (
                  <div
                    key={d.id_demande}
                    style={{
                      padding: '16px 24px',
                      borderBottom: index < mesDemandes.length - 1 ? `1px solid ${colors.cardBorder}` : 'none',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 16
                    }}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: config.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4 }}>
                      <IconStatut size={18} color={config.texte} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: colors.text }}>
                          {d.reference || `DEM-${d.id_demande}`}
                        </span>
                        <span style={{ fontSize: 11, color: colors.textMuted }}>
                          {new Date(d.created_at).toLocaleDateString('fr-FR')}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: 12, color: colors.textSecondary, marginBottom: 6 }}>
                        <div>
                          <span style={{ fontWeight: 500 }}>Demandeur :</span> {d.demandeur_prenom} {d.demandeur_nom}
                        </div>
                        <div>
                          <span style={{ fontWeight: 500 }}>Concerné :</span> {d.personne_prenom} {d.personne_nom}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: colors.textSecondary, marginBottom: 6 }}>
                        <div>
                          <span style={{ fontWeight: 500 }}>Nombre d'actes :</span> {nbActes}
                        </div>

                        {actes.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <span style={{ fontWeight: 500 }}>Détail des actes :</span>
                            {actes.map((a, idx) => {
                              const nomType = getNomTypeActe(a);
                              const nomSupplement = getNomSupplement(a);
                              const langue = a.langue ? `(${a.langue.toUpperCase()})` : '';

                              return (
                                <div
                                  key={idx}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '6px 10px',
                                    background: colors.input || '#F3F4F6',
                                    borderRadius: 6,
                                    fontSize: 11,
                                    flexWrap: 'wrap'
                                  }}
                                >
                                  <span style={{ fontWeight: 600, color: colors.text }}>
                                    📄 {nomType}
                                  </span>
                                  {nomSupplement && (
                                    <span style={{ color: '#4F46E5', fontWeight: 600 }}>
                                      + {nomSupplement}
                                    </span>
                                  )}
                                  {langue && (
                                    <span style={{ color: colors.textMuted }}>
                                      {langue}
                                    </span>
                                  )}
                                  <span style={{ marginLeft: 'auto', color: colors.primary, fontWeight: 600 }}>
                                    × {a.quantite}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: colors.primary }}>
                          {new Intl.NumberFormat('fr-FR').format(totalPrix || d.prix_total || d.prix || 0)} Ar
                        </span>
                        {d.service === 'express' && (
                          <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: 'rgba(245,158,11,0.15)', color: '#D97706', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Zap size={10} /> Express
                          </span>
                        )}
                        {(!d.service || d.service === 'standard') && (
                          <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: colors.primaryLight, color: colors.primary, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Shield size={10} /> Standard
                          </span>
                        )}
                      </div>

                      {d.statut === 'refusée' && d.commentaire_admin && (
                        <div
                          style={{
                            marginTop: 12,
                            padding: '10px 14px',
                            background: '#FEE2E2',
                            border: '1px solid #FCA5A5',
                            borderRadius: 8,
                            fontSize: 12,
                            color: '#991B1B',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 8,
                          }}
                        >
                          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                          <div>
                            <strong>Motif du refus :</strong>
                            <div style={{ marginTop: 4, lineHeight: 1.5 }}>
                              {d.commentaire_admin}
                            </div>
                          </div>
                        </div>
                      )}

                      {d.statut === 'acceptée' && (
                        <div
                          style={{
                            marginTop: 14,
                            paddingTop: 12,
                            borderTop: `1px dashed ${colors.cardBorder}`,
                          }}
                        >
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                            {d.statut_paiement === 'paye' && (
                              <span style={{
                                fontSize: 11, padding: '4px 10px', borderRadius: 20,
                                background: '#D1FAE5', color: '#065F46',
                                fontWeight: 700, border: '1px solid #10B981',
                              }}>
                                ✓ Payé
                              </span>
                            )}
                            {d.statut_paiement === 'en_attente_verification' && (
                              <span style={{
                                fontSize: 11, padding: '4px 10px', borderRadius: 20,
                                background: '#FEF3C7', color: '#92400E',
                                fontWeight: 700, border: '1px solid #F59E0B',
                              }}>
                                ⏳ En attente de vérification
                              </span>
                            )}
                            {d.statut_paiement === 'rejete' && (
                              <span style={{
                                fontSize: 11, padding: '4px 10px', borderRadius: 20,
                                background: '#FEE2E2', color: '#991B1B',
                                fontWeight: 700, border: '1px solid #EF4444',
                              }}>
                                ✗ Paiement rejeté
                              </span>
                            )}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 16,
                              flexWrap: 'wrap',
                            }}
                          >
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                              {d.pdf_path && (
                                <a
                                  href={`${API_URL}/demandes/${d.id_demande}/pdf`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: 8,
                                    background: '#10B981',
                                    color: '#fff',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    boxShadow: '0 2px 6px rgba(16,185,129,0.25)',
                                    transition: 'transform 0.15s',
                                  }}
                                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
                                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                                >
                                  <Download size={14} /> Imprimer Demande
                                </a>
                              )}

                              {/* ✅ BOUTON REÇU : Utilise la fonction Axios pour télécharger */}
                              {d.statut_paiement === 'paye' && (
                                <button
                                  onClick={() => telechargerRecu(d.id_demande, d.reference)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: 8,
                                    background: '#4F46E5',
                                    color: '#fff',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    boxShadow: '0 2px 6px rgba(79,70,229,0.25)',
                                    transition: 'transform 0.15s',
                                  }}
                                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
                                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                                >
                                  <FileText size={14} /> Télécharger le reçu
                                </button>
                              )}
                            </div>

                            <div>
                              {(!d.statut_paiement ||
                                d.statut_paiement === 'non_paye' ||
                                d.statut_paiement === 'rejete') && (
                                <button
                                  onClick={() => ouvrirPaiement(d)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: 8,
                                    background: '#3B82F6',
                                    color: '#fff',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    boxShadow: '0 2px 6px rgba(59,130,246,0.3)',
                                    transition: 'transform 0.15s',
                                  }}
                                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
                                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                                >
                                   Payer maintenant
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: config.bg, color: config.texte, fontWeight: 600, border: `1px solid ${config.border}33`, flexShrink: 0 }}>
                      {d.statut}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ background: colors.card, borderRadius: 14, border: `1px solid ${colors.cardBorder}`, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <h4 style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 600, color: colors.text }}>Services disponibles</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { icon: Shield, label: 'Standard', desc: 'Délai normal', couleur: colors.primary, bg: colors.primaryLight },
              { icon: Zap, label: 'Express', desc: 'Traitement rapide', couleur: '#D97706', bg: 'rgba(245,158,11,0.08)' },
            ].map(({ icon: Icon, label, desc, couleur, bg }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, background: bg }}>
                <Icon size={18} color={couleur} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{label}</div>
                  <div style={{ fontSize: 11, color: colors.textSecondary }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ===== MODALE MON COMPTE ===== */}
      {modalCompteOuvert && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(4px)' }}>
          <div ref={modalRef} style={{ background: colors.card, borderRadius: 16, width: '100%', maxWidth: 480, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '20px 24px', borderBottom: `1px solid ${colors.cardBorder}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: colors.primaryGradient, color: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <UserCircle size={20} />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Mon compte</h3>
              </div>
              <button onClick={fermerModalCompte} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: colors.primaryGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: '#fff' }}>
                  {profilDetaille?.nom?.charAt(0)}{profilDetaille?.prenom?.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: colors.text }}>{profilDetaille?.prenom} {profilDetaille?.nom}</div>
                  <div style={{ fontSize: 12, color: colors.textSecondary }}>
                    <Award size={12} style={{ display: 'inline', marginRight: 4 }} />
                    Citoyen
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
                  Informations personnelles
                </div>
                {[
                  { icon: Mail, label: 'Email', value: profilDetaille?.email },
                  { icon: Phone, label: 'Téléphone', value: profilDetaille?.contact || 'Non renseigné' },
                  { icon: MapPin, label: 'Adresse', value: profilDetaille?.adresse || 'Non renseignée' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: colors.input, borderRadius: 8, marginBottom: 8 }}>
                    <Icon size={16} color={colors.textSecondary} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: colors.textSecondary }}>{label}</div>
                      <div style={{ fontSize: 13, color: colors.text, fontWeight: 500 }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={ouvrirModalChangerMdp} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px', borderRadius: 8, border: `1px solid ${colors.cardBorder}`, background: colors.card, color: colors.primary, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                <Key size={16} />
                Changer mon mot de passe
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODALE CHANGER MOT DE PASSE ===== */}
      {modalChangerMdpOuvert && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(4px)' }}>
          <div ref={modalRef} style={{ background: colors.card, borderRadius: 16, width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '20px 24px', borderBottom: `1px solid ${colors.cardBorder}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: colors.primaryGradient, color: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Key size={20} />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Changer mot de passe</h3>
              </div>
              <button onClick={fermerModalChangerMdp} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleChangerMotDePasse} style={{ padding: '24px' }}>
              {erreurMdp && (
                <div style={{ padding: '10px 12px', borderRadius: 8, background: '#FEE2E2', color: '#991B1B', fontSize: 12, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={14} />
                  {erreurMdp}
                </div>
              )}

              {succesMdp && (
                <div style={{ padding: '10px 12px', borderRadius: 8, background: '#D1FAE5', color: '#065F46', fontSize: 12, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle size={14} />
                  {succesMdp}
                </div>
              )}

              {[
                { label: 'Ancien mot de passe', value: ancienMotDePasse, setter: setAncienMotDePasse, visible: afficherAncienMdp, toggle: () => setAfficherAncienMdp(!afficherAncienMdp), placeholder: 'Entrez votre ancien mot de passe' },
                { label: 'Nouveau mot de passe', value: nouveauMotDePasse, setter: setNouveauMotDePasse, visible: afficherNouveauMdp, toggle: () => setAfficherNouveauMdp(!afficherNouveauMdp), placeholder: 'Entrez votre nouveau mot de passe', hint: 'Minimum 6 caractères' },
                { label: 'Confirmer le mot de passe', value: confirmerMotDePasse, setter: setConfirmerMotDePasse, visible: afficherConfirmerMdp, toggle: () => setAfficherConfirmerMdp(!afficherConfirmerMdp), placeholder: 'Confirmez votre nouveau mot de passe' },
              ].map(({ label, value, setter, visible, toggle, placeholder, hint }) => (
                <div key={label} style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 500, color: colors.text, display: 'block', marginBottom: 4 }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={visible ? 'text' : 'password'}
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      placeholder={placeholder}
                      style={{ width: '100%', padding: '10px 40px 10px 12px', borderRadius: 8, border: `1px solid ${colors.inputBorder}`, fontSize: 13, color: colors.text, background: colors.input, outline: 'none' }}
                    />
                    <button type="button" onClick={toggle} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: colors.textSecondary, cursor: 'pointer', padding: 4 }}>
                      {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {hint && <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{hint}</div>}
                </div>
              ))}

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={fermerModalChangerMdp} style={{ flex: 1, padding: '10px', borderRadius: 8, border: `1px solid ${colors.cardBorder}`, background: colors.card, color: colors.textSecondary, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                  Annuler
                </button>
                <button type="submit" disabled={chargementMdp} style={{ flex: 2, padding: '10px', borderRadius: 8, border: 'none', background: colors.primaryGradient, color: '#fff', cursor: chargementMdp ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600, opacity: chargementMdp ? 0.7 : 1 }}>
                  {chargementMdp ? 'Changement en cours...' : 'Changer le mot de passe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}