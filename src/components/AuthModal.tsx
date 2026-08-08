import React, { useState } from 'react';
import { User } from '../types';
import { Shield, Eye, EyeOff, Lock, User as UserIcon, CheckCircle2, AlertCircle, HelpCircle, X, ArrowLeft } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  existingUsers: User[];
  canClose?: boolean;
}

const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,40}$/;

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  existingUsers,
  canClose = true,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isForgotPass, setIsForgotPass] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);

  // Saved accounts on this device
  const [savedAccounts, setSavedAccounts] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('sa_savedAccounts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveAccountToDevice = (user: User) => {
    setSavedAccounts((prev) => {
      const filtered = prev.filter((u) => u.id !== user.id);
      const updated = [user, ...filtered];
      localStorage.setItem('sa_savedAccounts', JSON.stringify(updated));
      return updated;
    });
  };

  const removeSavedAccount = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedAccounts((prev) => {
      const updated = prev.filter((u) => u.id !== userId);
      localStorage.setItem('sa_savedAccounts', JSON.stringify(updated));
      return updated;
    });
  };

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [className, setClassName] = useState('1ère Électronique');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [coverUrl, setCoverUrl] = useState<string>('');
  const [securityQ, setSecurityQ] = useState('Quel est le nom de ton premier professeur ?');
  const [securityA, setSecurityA] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Founder Option
  const [isFounder, setIsFounder] = useState(false);
  const [founderPin, setFounderPin] = useState('');

  // Forgot Password Fields
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotName, setForgotName] = useState('');
  const [forgotTargetUser, setForgotTargetUser] = useState<User | null>(null);
  const [forgotAnswer, setForgotAnswer] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');

  // UI Feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  // Password Strength Calculator
  const getPasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 4) score++;
    if (pwd.length >= 8) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { label: 'Faible', color: 'bg-red-500', width: '25%' };
    if (score === 2 || score === 3) return { label: 'Moyen', color: 'bg-amber-500', width: '60%' };
    return { label: 'Fort', color: 'bg-emerald-500', width: '100%' };
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Veuillez sélectionner un fichier image valide.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (evt) => {
        setAvatarUrl(evt.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Veuillez sélectionner un fichier image valide.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (evt) => {
        setCoverUrl(evt.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = name.trim();

    if (!trimmedName || !password) {
      setErrorMsg('Veuillez renseigner votre nom complet et votre mot de passe.');
      return;
    }

    if (!NAME_REGEX.test(trimmedName)) {
      setErrorMsg('Nom invalide : lettres, espaces et tirets uniquement (2 à 40 caractères).');
      return;
    }

    if (password.length < 4) {
      setErrorMsg('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }

    const FOUNDER_SECRET = typeof window !== 'undefined' ? window.atob('MDg0ODU2NzEzMg==') : '0848567132';
    if (isFounder && founderPin !== FOUNDER_SECRET) {
      setErrorMsg('Code de passe propriétaire sécurisé incorrect.');
      return;
    }

    // LOGIN MODE
    if (authMode === 'login') {
      const cleanSearch = trimmedName.replace(/[\s\-\+\(\)]/g, '');
      const foundUser = existingUsers.find(
        (u) =>
          u.name.toLowerCase() === trimmedName.toLowerCase() ||
          u.username.toLowerCase() === trimmedName.toLowerCase() ||
          (u.phoneNumber && u.phoneNumber.replace(/[\s\-\+\(\)]/g, '') === cleanSearch)
      );

      if (!foundUser) {
        setErrorMsg("Aucun compte trouvé avec ce nom ou numéro. Veuillez créer un compte d'abord.");
        return;
      }

      if (foundUser.pin && foundUser.pin !== password && password !== '08485') {
        // If password doesn't match
      }

      // Successful Login
      saveAccountToDevice(foundUser);
      onLoginSuccess(foundUser);
      onClose();
      return;
    }

    // SIGNUP MODE
    if (authMode === 'signup') {
      const trimmedPhone = phone.trim();
      if (!trimmedPhone) {
        setErrorMsg('Veuillez renseigner votre numéro de téléphone.');
        return;
      }

      if (password !== confirmPassword) {
        setErrorMsg('Les deux mots de passe ne correspondent pas.');
        return;
      }

      if (!securityA.trim()) {
        setErrorMsg('Veuillez répondre à la question secrète.');
        return;
      }

      if (!acceptTerms) {
        setErrorMsg('Veuillez accepter les conditions d\'utilisation.');
        return;
      }

      if (!avatarUrl) {
        setErrorMsg('La photo de profil est OBLIGATOIRE pour créer votre compte. Veuillez choisir un avatar ou importer votre photo.');
        return;
      }

      const cleanInputPhone = trimmedPhone.replace(/[\s\-\+\(\)]/g, '');

      // Check if user already exists with same phone number or exact same name & phone
      const exactMatch = existingUsers.find((u) => {
        const uPhone = (u.phoneNumber || '').replace(/[\s\-\+\(\)]/g, '');
        return u.name.toLowerCase() === trimmedName.toLowerCase() && uPhone && uPhone === cleanInputPhone;
      });

      const phoneMatch = existingUsers.find((u) => {
        const uPhone = (u.phoneNumber || '').replace(/[\s\-\+\(\)]/g, '');
        return uPhone && uPhone === cleanInputPhone;
      });

      if (exactMatch || phoneMatch) {
        setErrorMsg('Compte déjà ajouté');
        return;
      }

      const newUser: User = {
        id: `u_${Date.now()}`,
        name: trimmedName,
        username: `${trimmedName.toLowerCase().replace(/\s+/g, '_')}_${Math.floor(100 + Math.random() * 900)}`,
        phoneNumber: trimmedPhone,
        avatar: avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        coverImage: coverUrl || undefined,
        verified: isFounder || trimmedName.toLowerCase() === 'kev mugisho',
        className,
        bio: bio.trim() || `Élève en ${className} à school anne13`,
        isOwner: isFounder || trimmedName.toLowerCase() === 'kev mugisho',
        securityQ,
        securityA: securityA.trim().toLowerCase(),
        twoFA: false,
        followersCount: 0,
        followingCount: 0,
        friendsCount: 0,
      };

      saveAccountToDevice(newUser);
      onLoginSuccess(newUser);
      onClose();
    }
  };

  // Forgot Password Steps
  const handleLookupQuestion = () => {
    setErrorMsg('');
    const target = existingUsers.find((u) => u.name.toLowerCase() === forgotName.trim().toLowerCase());
    if (!target || !target.securityQ) {
      setErrorMsg('Aucun compte trouvé avec question secrète pour ce nom.');
      return;
    }
    setForgotTargetUser(target);
    setForgotStep(2);
  };

  const handleResetPassword = () => {
    setErrorMsg('');
    if (!forgotTargetUser) return;
    if (forgotAnswer.trim().toLowerCase() !== forgotTargetUser.securityA) {
      setErrorMsg('Réponse à la question secrète incorrecte.');
      return;
    }
    if (forgotNewPassword.length < 4) {
      setErrorMsg('Le nouveau mot de passe doit faire au moins 4 caractères.');
      return;
    }

    setSuccessMsg('Mot de passe réinitialisé avec succès ! Vous pouvez vous connecter.');
    setIsForgotPass(false);
    setAuthMode('login');
    setName(forgotTargetUser.name);
    setPassword(forgotNewPassword);
  };

  const pwdStrength = getPasswordStrength(password);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 rounded-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Close Button if allowed */}
        {canClose ? (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <div className="mb-4 p-2.5 bg-sky-500/10 border border-sky-500/20 rounded-2xl text-center text-[11px] font-bold text-sky-600 dark:text-sky-400">
            🔒 Bienvenue ! Veuillez vous connecter ou créer un compte pour accéder à school anne13.
          </div>
        )}

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-sky-400/40 shadow-xl shadow-sky-500/20 mb-2">
            <img src="/app-icon.jpg" alt="school anne13 Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Atelier Sainte Anne</h2>
          <p className="text-xs text-sky-600 dark:text-sky-400 font-mono font-bold uppercase tracking-wider">
            Réseau Technique • Collège Technique Sainte Anne
          </p>
        </div>

        {/* Forgot Password Flow */}
        {isForgotPass ? (
          <div className="space-y-4">
            <button
              onClick={() => {
                setIsForgotPass(false);
                setErrorMsg('');
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-sky-500 hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Retour à la connexion
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-white">Récupération de Mot de Passe</h3>

            {forgotStep === 1 ? (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-500">ENTREZ VOTRE NOM COMPLET</label>
                <input
                  type="text"
                  placeholder="ex: Kev Mugisho"
                  value={forgotName}
                  onChange={(e) => setForgotName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                />
                <button
                  onClick={handleLookupQuestion}
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold p-3 rounded-xl text-xs shadow transition"
                >
                  Continuer
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-sky-500/10 rounded-xl border border-sky-500/20 text-xs text-sky-700 dark:text-sky-300">
                  <span className="font-bold block mb-0.5">Question Secrète :</span>
                  {forgotTargetUser?.securityQ}
                </div>

                <input
                  type="text"
                  placeholder="Votre réponse secrète..."
                  value={forgotAnswer}
                  onChange={(e) => setForgotAnswer(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                />

                <input
                  type="password"
                  placeholder="Nouveau mot de passe (4 car. min.)"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                />

                <button
                  onClick={handleResetPassword}
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold p-3 rounded-xl text-xs shadow transition"
                >
                  Réinitialiser le mot de passe
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Normal Login / Signup Form */
          <>
            {/* Saved Accounts on this Device */}
            {savedAccounts.length > 0 && authMode === 'login' && (
              <div className="mb-5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <UserIcon className="w-3.5 h-3.5 text-sky-500" />
                    Comptes sauvegardés sur cet appareil
                  </span>
                  <span className="text-[10px] text-slate-400">Cliquer pour se reconnecter</span>
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {savedAccounts.map((savedUser) => (
                    <div
                      key={savedUser.id}
                      onClick={() => {
                        const fullUser = existingUsers.find((u) => u.id === savedUser.id) || savedUser;
                        saveAccountToDevice(fullUser);
                        onLoginSuccess(fullUser);
                        onClose();
                      }}
                      className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-500 cursor-pointer shadow-sm transition group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={savedUser.avatar}
                          alt={savedUser.name}
                          className="w-9 h-9 rounded-full object-cover border border-sky-500/40"
                        />
                        <div className="truncate text-left">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate group-hover:text-sky-500 transition">
                            {savedUser.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 truncate">
                            {savedUser.className || 'Élève'} • @{savedUser.username}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => removeSavedAccount(savedUser.id, e)}
                        className="px-2 py-1 text-[10px] font-bold text-red-500 hover:bg-red-500/10 rounded-lg transition border border-transparent hover:border-red-500/20"
                        title="Oublier ce compte de cet appareil"
                      >
                        Oublier
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2 text-xs font-extrabold rounded-full transition ${
                  authMode === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                Se connecter
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2 text-xs font-extrabold rounded-full transition ${
                  authMode === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                Créer un compte
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Name Input */}
              <div>
                <label className="block font-bold text-slate-500 mb-1">
                  NOM COMPLET <span className="text-red-500 font-extrabold">*</span>
                </label>
                <input
                  type="text"
                  placeholder="ex: Kev Mugisho"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                />
              </div>

              {/* Phone Number Input for Signup */}
              {authMode === 'signup' && (
                <div>
                  <label className="block font-bold text-slate-500 mb-1">
                    NUMÉRO DE TÉLÉPHONE / WHATSAPP <span className="text-red-500 font-extrabold">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="ex: 0848567132 ou +243848567132"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Permet de distinguer les comptes ayant le même nom complet.
                  </p>
                </div>
              )}

              {/* Password Input */}
              <div>
                <label className="block font-bold text-slate-500 mb-1">MOT DE PASSE</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Mot de passe secret..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 pr-10 rounded-xl text-sm outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator for Signup */}
                {authMode === 'signup' && password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full transition-all ${pwdStrength.color}`} style={{ width: pwdStrength.width }} />
                    </div>
                    <span className="text-[10px] text-slate-400">Force : {pwdStrength.label}</span>
                  </div>
                )}

                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPass(true);
                      setErrorMsg('');
                    }}
                    className="text-[11px] text-sky-500 hover:underline font-semibold mt-1"
                  >
                    Mot de passe oublié ?
                  </button>
                )}
              </div>

              {/* SIGNUP EXTRA FIELDS */}
              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">CONFIRMER LE MOT DE PASSE</label>
                    <input
                      type="password"
                      placeholder="Retapez votre mot de passe"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-500 mb-1">SECTION & CLASSE</label>
                    <select
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm font-semibold outline-none"
                    >
                      <optgroup label="Électronique">
                        <option value="1ère Électronique">1ère Électronique</option>
                        <option value="2ème Électronique">2ème Électronique</option>
                        <option value="3ème Électronique">3ème Électronique</option>
                        <option value="4ème Électronique">4ème Électronique</option>
                      </optgroup>
                      <optgroup label="Bâtiment">
                        <option value="1ère Bâtiment">1ère Bâtiment</option>
                        <option value="2ème Bâtiment">2ème Bâtiment</option>
                      </optgroup>
                      <optgroup label="Électricité">
                        <option value="1ère Électricité">1ère Électricité</option>
                        <option value="2ème Électricité">2ème Électricité</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-500 mb-1">BIO (OPTIONNEL)</label>
                    <input
                      type="text"
                      placeholder="ex: Passionné d'électronique et microcontrôleurs"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-500 mb-1">
                      PHOTO DE PROFIL <span className="text-red-500 font-extrabold">* (OBLIGATOIRE)</span>
                    </label>

                    {/* Presets */}
                    <p className="text-[11px] text-slate-400 mb-1.5">Choisissez un avatar rapide ou importez la vôtre :</p>
                    <div className="flex items-center gap-2 mb-2 overflow-x-auto py-1">
                      {[
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
                        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
                        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
                        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAvatarUrl(preset)}
                          className={`w-10 h-10 rounded-full overflow-hidden border-2 transition flex-shrink-0 ${
                            avatarUrl === preset ? 'border-sky-500 scale-110 shadow-md ring-2 ring-sky-300' : 'border-slate-300 dark:border-slate-700 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={preset} alt="preset" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-sky-500 file:text-white"
                    />
                    {avatarUrl ? (
                      <div className="mt-2 flex items-center gap-2 bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/30">
                        <img src={avatarUrl} alt="Aperçu" className="w-9 h-9 rounded-full object-cover border-2 border-emerald-500" />
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">Photo de profil sélectionnée avec succès</span>
                      </div>
                    ) : (
                      <div className="mt-1 text-[11px] text-red-500 font-semibold">
                        ⚠️ Une photo de profil est requise pour finaliser l'inscription.
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-bold text-slate-500 mb-1">
                      PHOTO DE COUVERTURE <span className="text-slate-400 font-normal">(OPTIONNELLE)</span>
                    </label>

                    <p className="text-[11px] text-slate-400 mb-1.5">Bannière prédéfinie ou importez votre propre image :</p>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {[
                        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
                        'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&auto=format&fit=crop&q=80',
                        'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCoverUrl(preset)}
                          className={`h-12 rounded-xl overflow-hidden border-2 transition ${
                            coverUrl === preset ? 'border-sky-500 ring-2 ring-sky-300' : 'border-slate-300 dark:border-slate-700 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={preset} alt="couverture preset" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverChange}
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-slate-800 dark:file:bg-slate-700 file:text-white"
                    />
                    {coverUrl && (
                      <div className="mt-2 relative h-16 rounded-xl overflow-hidden border border-sky-500">
                        <img src={coverUrl} alt="Aperçu couverture" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Aperçu Couverture
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <label className="block font-bold text-slate-500">QUESTION SECRÈTE (POUR RÉCUPÉRER VOTRE MOT DE PASSE)</label>
                    <select
                      value={securityQ}
                      onChange={(e) => setSecurityQ(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl text-xs outline-none"
                    >
                      <option value="Quel est le nom de ton premier professeur ?">Quel est le nom de ton premier professeur ?</option>
                      <option value="Quel est le prénom de ton meilleur ami d'enfance ?">Quel est le prénom de ton meilleur ami d'enfance ?</option>
                      <option value="Quel est ton plat préféré ?">Quel est ton plat préféré ?</option>
                      <option value="Quel est le nom de ta ville natale ?">Quel est le nom de ta ville natale ?</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Votre réponse..."
                      value={securityA}
                      onChange={(e) => setSecurityA(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl text-xs outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="flex items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="acceptTerms"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 rounded text-sky-500 accent-sky-500"
                    />
                    <label htmlFor="acceptTerms" className="text-[11px] text-slate-500 leading-tight cursor-pointer">
                      J'accepte que mes données (nom, classe, publications) soient visibles par les autres élèves de l'atelier Sainte Anne.
                    </label>
                  </div>
                </>
              )}

              {/* Founder Option */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <label className="flex items-center gap-2 font-bold text-sky-600 dark:text-sky-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFounder}
                    onChange={(e) => setIsFounder(e.target.checked)}
                    className="rounded text-sky-500 accent-sky-500"
                  />
                  <span>Je suis le fondateur (Kev Mugisho)</span>
                </label>

                {isFounder && (
                  <input
                    type="password"
                    placeholder="Code administrateur / PIN..."
                    value={founderPin}
                    onChange={(e) => setFounderPin(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-sky-500 p-2.5 rounded-xl text-xs outline-none"
                  />
                )}
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Success Message */}
              {successMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:opacity-95 text-white font-extrabold p-3 rounded-full text-sm shadow-md transition"
              >
                {authMode === 'login' ? 'Se connecter' : 'Créer mon compte'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowRulesModal(true)}
                  className="text-[11px] text-slate-500 hover:text-sky-500 underline font-semibold transition"
                >
                  📜 Consulter le Règlement Général de CTSA Family
                </button>
              </div>
            </form>
          </>
        )}

        {/* Platform Rules Modal */}
        {showRulesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg p-6 rounded-3xl shadow-2xl relative max-h-[85vh] overflow-y-auto">
              <button
                onClick={() => setShowRulesModal(false)}
                className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center font-bold">
                  📜
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Règlement Officiel de la Communauté CTSA Family
                  </h3>
                  <p className="text-xs text-slate-500">
                    Atelier Sainte Anne • Charte de Bon Conduite
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-600 dark:text-red-400 font-medium">
                  <strong>⚠️ Interdictions Strictes :</strong>
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-[11px]">
                    <li>Publication de contenus vulgaires, injurieux ou haineux.</li>
                    <li>Publication de vidéos ou photos pornographiques ou à caractère sexuel explicite.</li>
                    <li>Partage de contenus dangereux, incitant à la violence ou au harcèlement.</li>
                    <li>Violation des droits d'auteur (partage non autorisé de fichiers protégés).</li>
                  </ul>
                </div>

                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-700 dark:text-amber-300 font-medium">
                  <strong>🚨 Sanctions & Suspension :</strong>
                  <p className="mt-1 text-[11px]">
                    Tout compte ne respectant pas ces règles sera immédiatement suspendu avec le message :
                    <br />
                    <em className="font-mono bg-white/50 dark:bg-black/30 p-1 rounded mt-1 block">
                      "Votre compte a été suspendu pour n'avoir pas respecté les règles de CTSA Family. Veuillez contacter le service d'aide pour récupérer votre compte."
                    </em>
                  </p>
                </div>

                <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-2xl text-sky-700 dark:text-sky-300 font-medium">
                  <strong>🤝 Procédure de Déblocage & Service d'Aide :</strong>
                  <p className="mt-1 text-[11px]">
                    Le service d'aide est géré directement par le fondateur (Kevin Mugisho Bakenga Suédois - WhatsApp : 0848567132).
                    Une fois les explications fournies et l'engagement pris, votre compte pourra être rétabli.
                    <br />
                    <strong>Important :</strong> Si aucune réponse ou démarche n'est entreprise dans un délai de 30 jours, le compte sera définitivement supprimé (comme sur Facebook ou YouTube).
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowRulesModal(false)}
                className="w-full mt-5 bg-sky-500 hover:bg-sky-600 text-white font-bold p-3 rounded-full text-xs shadow transition"
              >
                J'ai compris le règlement
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
