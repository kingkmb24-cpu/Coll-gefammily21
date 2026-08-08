import React, { useState } from 'react';
import { User, VerificationRequest } from '../types';
import { Award, CheckCircle2, Send, DollarSign, Phone, ShieldCheck, X, Sparkles, Heart } from 'lucide-react';

interface CertificationModalProps {
  currentUser: User;
  onClose: () => void;
  onSubmitRequest: (requestData: { nom: string; postNom: string; phoneNumber: string; passwordConfirm: string }) => void;
}

export const CertificationModal: React.FC<CertificationModalProps> = ({
  currentUser,
  onClose,
  onSubmitRequest,
}) => {
  const [nom, setNom] = useState(currentUser.name.split(' ')[0] || '');
  const [postNom, setPostNom] = useState(currentUser.postNom || currentUser.name.split(' ')[1] || '');
  const [phoneNumber, setPhoneNumber] = useState(currentUser.phoneNumber || '');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [hasTransferred, setHasTransferred] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const totalLikes = currentUser.totalLikesReceived || 12450;
  const targetLikes = 30000;
  const likesProgress = Math.min(100, Math.round((totalLikes / targetLikes) * 100));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim() || !postNom.trim() || !phoneNumber.trim() || !passwordConfirm) {
      setErrorMsg('Veuillez remplir tous les champs du sondage de certification.');
      return;
    }
    if (!hasTransferred) {
      setErrorMsg('Veuillez confirmer le transfert de 20$ sur le numéro 0859116224.');
      return;
    }

    onSubmitRequest({
      nom: nom.trim(),
      postNom: postNom.trim(),
      phoneNumber: phoneNumber.trim(),
      passwordConfirm,
    });
    setIsSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-600 to-indigo-600 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
              <Award className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Programme de Certification Officielle</h3>
              <p className="text-sky-100 text-xs">Badge de vérification bleu & Prime de 10$</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full text-white/80 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Earnings Info Box */}
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Avantage Exclusif Membre Certifié</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
              Une fois certifié(e), vous gagnez <strong className="text-emerald-600 dark:text-emerald-400 font-black">10$</strong> dès que vos publications accumulent un total de <strong className="text-amber-600 dark:text-amber-400 font-black">30 000 J'aime (Likes)</strong> !
            </p>

            {/* Like progress bar */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-slate-500 flex items-center gap-1">
                  <Heart className="w-3 h-3 text-red-500 fill-red-500" /> Progression actuelle
                </span>
                <span className="text-sky-600 font-mono">{(totalLikes || 0).toLocaleString()} / 30 000 likes ({likesProgress}%)</span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${likesProgress}%` }}
                />
              </div>
            </div>
          </div>

          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Demande envoyée avec succès !</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Le propriétaire examinera votre paiement de 20$ sur le numéro <strong>0859116224</strong> et validera votre badge de certification dans les plus brefs délais.
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-6 py-2.5 bg-sky-500 text-white font-bold text-xs rounded-xl hover:bg-sky-600 transition"
              >
                Fermer
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {/* Payment Instruction Banner */}
              <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 font-bold">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>Étape 1 : Paiement Mobile Money</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  Envoyez la somme de <strong>20$</strong> au numéro Mobile Money suivant :
                </p>
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-sky-300 dark:border-sky-700 text-center font-mono font-black text-sm text-sky-600 dark:text-sky-400 tracking-wider">
                  📞 0859116224
                </div>
              </div>

              {/* Survey Inputs */}
              <div className="space-y-3">
                <div className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                  Étape 2 : Sondage & Informations de vérification
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Nom *</label>
                    <input
                      type="text"
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Ex: Mugisho"
                      className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Post-nom *</label>
                    <input
                      type="text"
                      value={postNom}
                      onChange={(e) => setPostNom(e.target.value)}
                      placeholder="Ex: Kervin"
                      className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 font-medium mb-1">Numéro de téléphone d'envoi des 20$ *</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Ex: 0859116224 ou 08..."
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:border-sky-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-medium mb-1">Confirmer votre mot de passe compte *</label>
                  <input
                    type="password"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="Saisissez votre mot de passe"
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:border-sky-500"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={hasTransferred}
                    onChange={(e) => setHasTransferred(e.target.checked)}
                    className="w-4 h-4 rounded text-sky-500 accent-sky-500"
                  />
                  <span className="text-slate-700 dark:text-slate-300 font-medium">
                    J'atteste avoir transféré 20$ au numéro <strong>0859116224</strong>.
                  </span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold rounded-xl hover:from-sky-600 hover:to-indigo-700 shadow-lg flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Soumettre la demande</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
