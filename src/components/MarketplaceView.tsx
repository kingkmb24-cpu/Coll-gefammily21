import React, { useState } from 'react';
import { MarketplaceItem, User } from '../types';
import { checkContentModeration, reportContent } from '../utils/moderation';
import { Store, Tag, MapPin, MessageCircle, Plus, ShieldCheck, X, AlertTriangle, Flag } from 'lucide-react';

interface MarketplaceViewProps {
  items: MarketplaceItem[];
  currentUser: User;
  onOpenChatWithSeller: (seller: User, prefilledMsg: string) => void;
  onAddItem?: (newItem: MarketplaceItem) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  items,
  currentUser,
  onOpenChatWithSeller,
  onAddItem,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('Tous');
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [showSellModal, setShowSellModal] = useState(false);

  // New item form
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('Lyon (69000)');
  const [category, setCategory] = useState('Électronique & Photo');
  const [condition, setCondition] = useState<'Neuf' | 'Excellent' | 'Bon état'>('Excellent');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');

  const categories = ['Tous', 'Électronique & Photo', 'Informatique', 'Sports & Loisirs', 'Maison & Déco'];

  const filteredItems = activeCategory === 'Tous'
    ? items
    : items.filter((item) => item.category === activeCategory);

  const [sellModerationError, setSellModerationError] = useState<string | null>(null);
  const [reportedMsg, setReportedMsg] = useState<string | null>(null);

  const handleSellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSellModerationError(null);
    if (!title.trim() || !price || !image.trim()) return;

    const modCheck = checkContentModeration(`${title} ${description}`);
    if (!modCheck.isClean) {
      setSellModerationError(modCheck.reason || 'Annonce non conforme aux règles de la communauté.');
      return;
    }

    const newItem: MarketplaceItem = {
      id: `m_${Date.now()}`,
      title,
      price: parseFloat(price),
      currency: '€',
      location,
      image,
      category,
      condition,
      seller: currentUser,
      description,
      createdAt: "À l'instant",
    };

    if (onAddItem) onAddItem(newItem);
    setTitle('');
    setPrice('');
    setImage('');
    setDescription('');
    setShowSellModal(false);
  };

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Store className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Marketplace (Petites Annonces)
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-semibold">
                Annonces
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Achetez et vendez des articles d'occasion ou neufs près de chez vous.
            </p>
          </div>

          <button
            onClick={() => setShowSellModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Vendre un article</span>
          </button>
        </div>

        {/* Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition ${
                activeCategory === cat
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Marketplace Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedItem(item)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white font-extrabold text-sm px-3 py-1 rounded-full shadow-lg border border-white/20">
                {item.price} {item.currency}
              </div>
              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {item.condition}
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm line-clamp-1 group-hover:text-emerald-600 transition">
                  {item.title}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.location}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <img
                    src={item.seller.avatar}
                    alt={item.seller.name}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="text-slate-600 dark:text-slate-400 font-medium">
                    {item.seller.name}
                  </span>
                </div>
                <span className="text-slate-400 text-[10px]">{item.createdAt}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Item Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="relative h-64 overflow-hidden bg-black">
              <img
                src={selectedItem.image}
                alt={selectedItem.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 p-2 bg-black/60 text-white rounded-full hover:bg-black/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedItem.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedItem.location}</span>
                    <span>•</span>
                    <span className="font-semibold text-emerald-600">{selectedItem.condition}</span>
                  </div>
                </div>
                <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {selectedItem.price} {selectedItem.currency}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Description de l'annonceur
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>

              {/* Seller details & actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedItem.seller.avatar}
                    alt={selectedItem.seller.name}
                    className="w-10 h-10 rounded-full object-cover border"
                  />
                  <div>
                    <div className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {selectedItem.seller.name}
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    </div>
                    <span className="text-xs text-slate-400">Vendeur certifié sur la plateforme</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      reportContent({
                        targetId: selectedItem.id,
                        targetType: 'marketplace',
                        reportedBy: currentUser.id,
                        reason: 'Annonce suspecte ou inappropriée',
                      });
                      setReportedMsg('Merci, cette annonce a été signalée aux modérateurs.');
                      setTimeout(() => setReportedMsg(null), 4000);
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-xl hover:bg-red-500/10 transition"
                    title="Signaler l'annonce"
                  >
                    <Flag className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      onOpenChatWithSeller(
                        selectedItem.seller,
                        `Bonjour ${selectedItem.seller.name}, cet article ("${selectedItem.title}") est-il toujours disponible ?`
                      );
                      setSelectedItem(null);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Envoyer un message</span>
                  </button>
                </div>
              </div>

              {reportedMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>{reportedMsg}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Sell Item */}
      {showSellModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
              Vendre un article sur le Marketplace
            </h3>
            <form onSubmit={handleSellSubmit} className="space-y-3">
              {sellModerationError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400 font-semibold">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-500" />
                  <span>{sellModerationError}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Titre de l'annonce
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Appareil photo Canon EOS..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Prix (€)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="250"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    État
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="Neuf">Neuf</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Bon état">Bon état</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Photo de l'article (URL ou Importer depuis la galerie)
                </label>
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="https://images.unsplash.com/... ou téléchargez ci-dessous"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <label className="flex items-center justify-center gap-2 p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition border border-dashed border-slate-300 dark:border-slate-600">
                    <Store className="w-4 h-4 text-emerald-500" />
                    <span>Choisir une photo dans la Galerie / Fichiers</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            if (evt.target?.result) {
                              setImage(evt.target.result as string);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Précisez les détails, la facture, le lieu de remise..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSellModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-md"
                >
                  Publier l'annonce
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
