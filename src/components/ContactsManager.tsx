import React, { useState } from 'react';
import { Users, Trash2, Plus } from 'lucide-react';
import { Contact } from '../types';
import { translations } from '../translations';

interface ContactsManagerProps {
  contacts: Contact[];
  onUpdate: (updated: Contact[]) => void;
  language: 'en' | 'hi';
}

export default function ContactsManager({ contacts, onUpdate, language }: ContactsManagerProps) {
  const t = translations[language];
  const [filter, setFilter] = useState<Contact['status'] | 'all'>('all');
  
  // Add Contact Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStatus, setNewStatus] = useState<Contact['status']>('allow');
  const [newCategory, setNewCategory] = useState<Contact['category']>('Family');
  const [showForm, setShowForm] = useState(false);
  const [visibleCount, setVisibleCount] = useState(50);

  const toggleStatus = (id: string, current: Contact['status']) => {
    const sequence: Contact['status'][] = ['allow', 'screen', 'block'];
    const nextIdx = (sequence.indexOf(current) + 1) % sequence.length;
    const nextStatus = sequence[nextIdx];
    
    const updated = contacts.map((c) => {
      if (c.id === id) {
        return { ...c, status: nextStatus };
      }
      return c;
    });
    onUpdate(updated);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;

    // Check duplicate
    if (contacts.some((c) => c.phoneNumber.replace(/\s+/g, '') === newPhone.replace(/\s+/g, ''))) {
      alert(t.duplicateAlert);
      return;
    }

    const newContact: Contact = {
      id: 'c_' + Date.now(),
      name: newName,
      phoneNumber: newPhone,
      status: newStatus,
      category: newCategory,
    };

    onUpdate([newContact, ...contacts]);
    setNewName('');
    setNewPhone('');
    setShowForm(false);
  };

  const handleDeleteContact = (id: string) => {
    onUpdate(contacts.filter((c) => c.id !== id));
  };

  const handleGenerateMockData = () => {
    const newContacts: Contact[] = Array.from({ length: 2000 }).map((_, i) => ({
      id: 'gen_' + Date.now() + '_' + i,
      name: `Mock User ${i + 1}`,
      phoneNumber: `+1 (555) ${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      status: ['allow', 'screen', 'block'][Math.floor(Math.random() * 3)] as Contact['status'],
      category: ['Family', 'Work', 'Friends', 'Spam', 'Unknown'][Math.floor(Math.random() * 5)] as Contact['category'],
    }));
    onUpdate([...newContacts, ...contacts]);
    alert(language === 'hi' ? '2000 मॉक नंबर जोड़े गए!' : '2000 mock numbers added!');
  };

  const filteredContacts = contacts.filter((c) => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const displayedContacts = filteredContacts.slice(0, visibleCount);

  // Get initials for circular avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase() || '?';
  };

  // Get matching background class for category initials avatar for dark mode
  const getAvatarBg = (category: string) => {
    switch (category) {
      case 'Family': return 'bg-rose-500/10 border-rose-500/30 text-rose-300';
      case 'Work': return 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300';
      case 'Friends': return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300';
      case 'Spam': return 'bg-slate-800 border-slate-700 text-slate-400';
      default: return 'bg-amber-500/10 border-amber-500/30 text-amber-300';
    }
  };

  const translateCategory = (cat: Contact['category']) => {
    switch (cat) {
      case 'Family': return t.family;
      case 'Work': return t.work;
      case 'Friends': return t.friends;
      case 'Spam': return t.spam;
      default: return t.others;
    }
  };

  return (
    <div id="contacts-manager-container" className="bg-slate-900/95 backdrop-blur-md border border-slate-800/85 rounded-3xl p-6 space-y-5 shadow-2xl shadow-indigo-950/20 text-white transition-all duration-300">
      
      {/* Header and Toggle Add Action */}
      <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">{t.addressBook}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">{t.addressBookDesc}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleGenerateMockData}
            className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider px-3 py-2.5 rounded-xl transition duration-200 cursor-pointer shadow-md border bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
            title="Generate 2000 numbers for testing"
          >
            {language === 'hi' ? '+2000 मॉक जोड़ें' : '+2000 Mock'}
          </button>
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider px-4 py-2.5 rounded-xl transition duration-200 cursor-pointer shadow-md border ${
              showForm 
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-700 hover:shadow shadow-indigo-505 shadow-indigo-500/10'
            }`}
          >
            {showForm ? t.cancelBtn : t.addContactBtn}
            <Plus className={`w-3.5 h-3.5 transition-transform duration-300 ${showForm ? 'rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {/* FORM: REGISTER NEW CONTACT */}
      {showForm && (
        <form onSubmit={handleAddContact} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-4 animate-fade-in relative z-20 shadow-inner">
          <h4 className="text-xs font-black text-slate-200 tracking-wider uppercase">{t.addRuleTitle}</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">{t.fullName}</label>
              <input 
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Rachel Green"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-semibold transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">{t.phoneNo}</label>
              <input 
                type="tel"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="e.g. +1 (555) 304-9423"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-white font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-semibold transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">{t.initialBehavior}</label>
              <select 
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as Contact['status'])}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-xl p-2.5 focus:border-indigo-500 focus:outline-none font-semibold cursor-pointer transition text-xs"
              >
                <option value="allow">{t.alwaysAllow}</option>
                <option value="screen">{t.screenCall}</option>
                <option value="block">{t.alwaysBlock}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">{t.groupCategory}</label>
              <select 
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Contact['category'])}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-xl p-2.5 focus:border-indigo-500 focus:outline-none font-semibold cursor-pointer transition text-xs"
              >
                <option value="Family">{t.family}</option>
                <option value="Work">{t.work}</option>
                <option value="Friends">{t.friends}</option>
                <option value="Spam">{t.spam}</option>
                <option value="Unknown">{t.others}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-455 text-slate-400 hover:text-white px-3.5 py-1.5 rounded-lg transition font-semibold"
            >
              Close
            </button>
            <button
              type="submit"
              className="text-xs font-bold tracking-wide uppercase bg-indigo-650 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl transition cursor-pointer shadow-md border border-indigo-700"
            >
              {t.saveRule}
            </button>
          </div>
        </form>
      )}

      {/* FILTER BUTTONS ROW */}
      <div className="flex flex-wrap gap-2 items-center text-xs">
        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mr-1">{t.filterRows}</span>
        {(['all', 'allow', 'screen', 'block'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-sans font-bold transition cursor-pointer border ${
              filter === st 
                ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-md' 
                : 'bg-slate-950/40 border-slate-805 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/80 shadow-none'
            }`}
          >
            {st === 'all' ? t.allRows : st === 'allow' ? t.allowedTag : st === 'screen' ? t.screenTag : t.blockedTag}
          </button>
        ))}
      </div>

      {/* CONTACTS LIST BODY */}
      <div className="space-y-2 overflow-y-auto max-h-[350px] pr-1">
        {filteredContacts.length === 0 ? (
          <div className="text-center py-10 bg-slate-955 bg-slate-950/40 border border-slate-805 border-slate-800 border-dashed rounded-2xl">
            <p className="text-xs text-slate-400 font-semibold">{t.noContacts}</p>
          </div>
        ) : (
          <>
          {displayedContacts.map((c) => {
            const avatarStyle = getAvatarBg(c.category);
            return (
              <div 
                key={c.id} 
                className="flex items-center justify-between bg-slate-950/40 p-3 rounded-2xl border border-slate-800 hover:bg-indigo-950/10 hover:border-indigo-500/20 hover:shadow-md transition duration-200 group"
              >
                {/* Left Side: Avatar + Names */}
                <div className="flex items-center gap-3.5 min-w-0 pr-2">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 select-none ${avatarStyle}`}>
                    {getInitials(c.name)}
                  </div>
                  
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white truncate max-w-[120px] sm:max-w-[180px]">{c.name}</span>
                      <span className="text-[8px] bg-slate-900 border border-slate-805 text-slate-300 px-1.5 py-0.5 rounded-md font-extrabold uppercase tracking-widest">
                        {translateCategory(c.category)}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-mono text-slate-405 text-slate-400 block font-medium">{c.phoneNumber}</span>
                  </div>
                </div>

                {/* Right Side: Active Filter Toggles */}
                <div id={`contact-controls-${c.id}`} className="flex items-center gap-2.5 shrink-0">
                  
                  {/* Status Toggle Button Tag */}
                  <button
                    type="button"
                    onClick={() => toggleStatus(c.id, c.status)}
                    className={`px-3 py-1.5 rounded-xl text-[9.5px] tracking-wider font-mono font-bold transition cursor-pointer border flex items-center gap-1.5 select-none ${
                      c.status === 'allow'
                        ? 'bg-indigo-500/10 text-indigo-305 text-indigo-300 border-indigo-500/25 hover:bg-indigo-500/20'
                        : c.status === 'screen'
                          ? 'bg-amber-500/10 text-amber-305 text-amber-300 border-amber-500/25 hover:bg-amber-500/20'
                          : 'bg-rose-500/10 text-rose-305 text-rose-300 border-rose-500/25 hover:bg-rose-500/20'
                    }`}
                    title={t.contactsTip}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      c.status === 'allow'
                        ? 'bg-indigo-400'
                        : c.status === 'screen'
                          ? 'bg-amber-400 animate-pulse'
                          : 'bg-rose-400'
                    }`} />
                    <span>{c.status === 'allow' ? t.allowedTag : c.status === 'screen' ? t.screenTag : t.blockedTag}</span>
                  </button>

                  {/* Elegant Delete and trash button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteContact(c.id)}
                    className="text-slate-500 hover:text-rose-400 p-2 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition duration-150"
                    title={t.deleteRuleTitle}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {visibleCount < filteredContacts.length && (
            <div className="flex justify-center pt-2 pb-1">
              <button
                type="button"
                onClick={() => setVisibleCount(prev => prev + 50)}
                className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 px-4 py-2 rounded-xl transition border border-indigo-500/30 cursor-pointer"
              >
                {language === 'hi' ? 'और दिखाएं' : 'Load More'} ({filteredContacts.length - visibleCount} {language === 'hi' ? 'बाकी' : 'remaining'})
              </button>
            </div>
          )}
          </>
        )}
      </div>

      {/* Tutorial segment */}
      <div className="border border-slate-800 bg-slate-950/40 p-3.5 rounded-2xl text-[10.5px] text-slate-400 leading-normal flex gap-2.5">
        <span className="text-indigo-400 font-bold font-mono">💡</span>
        <p className="text-slate-350">
          {t.contactsTip}
        </p>
      </div>
    </div>
  );
}
