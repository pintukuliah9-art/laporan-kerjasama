import { useAppStore } from '../hooks/useAppStore';
import { Save, Cloud, UploadCloud, Plus, Trash2, Settings as SettingsIcon, Users, Target, FileSignature } from 'lucide-react';
import { useState, useEffect } from 'react';

function StringListEditor({ 
  title, 
  items, 
  onChange, 
  placeholder,
  icon: Icon
}: { 
  title: string; 
  items: string[]; 
  onChange: (items: string[]) => void;
  placeholder: string;
  icon: any;
}) {
  const [newItem, setNewItem] = useState('');

  const handleAdd = () => {
    if (newItem.trim() && !items.includes(newItem.trim())) {
      onChange([...items, newItem.trim()]);
      setNewItem('');
    }
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center gap-2">
        <Icon size={18} className="text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      <div className="p-4 space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder={placeholder}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
          />
          <button
            onClick={handleAdd}
            disabled={!newItem.trim()}
            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            <Plus size={18} />
          </button>
        </div>
        
        {items.length === 0 ? (
          <div className="text-center py-6 text-sm text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
            Belum ada data
          </div>
        ) : (
          <ul className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
            {items.map((item, index) => (
              <li key={index} className="flex justify-between items-center bg-gray-50 px-3 py-2.5 rounded-lg border border-gray-100 group hover:border-blue-200 transition-colors">
                <span className="text-sm text-gray-700 font-medium">{item}</span>
                <button
                  onClick={() => handleRemove(index)}
                  className="text-gray-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Hapus"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function Settings() {
  const { settings, updateSettings, syncAllToCloud, isSyncing } = useAppStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSave = () => {
    updateSettings(localSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex items-center gap-3 border-b border-gray-200 pb-6">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
          <SettingsIcon size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan Aplikasi</h1>
          <p className="text-gray-500 mt-1">Konfigurasi sistem, integrasi, dan data referensi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: System Settings */}
        <div className="lg:col-span-1 space-y-6">
          {/* Google Sheets Integration */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-5 py-4 border-b border-gray-200 flex items-center gap-2">
              <Cloud className="text-blue-600" size={20} />
              <h2 className="text-base font-semibold text-gray-900">Integrasi Cloud (Backend)</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Backend Utama (Default)</label>
                <input
                  type="text"
                  value={localSettings.googleScriptUrl || ''}
                  onChange={(e) => setLocalSettings({ ...localSettings, googleScriptUrl: e.target.value })}
                  placeholder="https://script.google.com/macros/s/..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-shadow"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Backend Laporan Mitra</label>
                <input
                  type="text"
                  value={localSettings.googleScriptUrl_reports || ''}
                  onChange={(e) => setLocalSettings({ ...localSettings, googleScriptUrl_reports: e.target.value })}
                  placeholder="Opsional, gunakan backend utama jika kosong"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-shadow"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Backend Marketing</label>
                <input
                  type="text"
                  value={localSettings.googleScriptUrl_marketing || ''}
                  onChange={(e) => setLocalSettings({ ...localSettings, googleScriptUrl_marketing: e.target.value })}
                  placeholder="Opsional, gunakan backend utama jika kosong"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-shadow"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Backend Keuangan</label>
                <input
                  type="text"
                  value={localSettings.googleScriptUrl_finance || ''}
                  onChange={(e) => setLocalSettings({ ...localSettings, googleScriptUrl_finance: e.target.value })}
                  placeholder="Opsional, gunakan backend utama jika kosong"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-shadow"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Backend Administrasi</label>
                <input
                  type="text"
                  value={localSettings.googleScriptUrl_admin || ''}
                  onChange={(e) => setLocalSettings({ ...localSettings, googleScriptUrl_admin: e.target.value })}
                  placeholder="Opsional, gunakan backend utama jika kosong"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition-shadow"
                />
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  URL Web App untuk menyimpan data secara online ke Google Sheets. Anda bisa memisahkan database untuk masing-masing divisi.
                </p>
              </div>
              {(settings.googleScriptUrl || settings.googleScriptUrl_reports || settings.googleScriptUrl_marketing || settings.googleScriptUrl_finance || settings.googleScriptUrl_admin) && (
                <button
                  onClick={syncAllToCloud}
                  disabled={isSyncing}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium disabled:opacity-50"
                >
                  <UploadCloud size={18} />
                  {isSyncing ? 'Sedang Sinkronisasi...' : 'Sinkronisasi Manual'}
                </button>
              )}
            </div>
          </div>

          {/* Default Signer */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-5 py-4 border-b border-gray-200 flex items-center gap-2">
              <FileSignature className="text-gray-600" size={20} />
              <h2 className="text-base font-semibold text-gray-900">Penandatangan Laporan</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={localSettings.defaultSigner.name}
                  onChange={(e) => setLocalSettings({
                    ...localSettings,
                    defaultSigner: { ...localSettings.defaultSigner, name: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jabatan</label>
                <input
                  type="text"
                  value={localSettings.defaultSigner.role}
                  onChange={(e) => setLocalSettings({
                    ...localSettings,
                    defaultSigner: { ...localSettings.defaultSigner, role: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Kota</label>
                <input
                  type="text"
                  value={localSettings.defaultSigner.city}
                  onChange={(e) => setLocalSettings({
                    ...localSettings,
                    defaultSigner: { ...localSettings.defaultSigner, city: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Marketing Settings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="text-orange-500" size={20} />
                <h2 className="text-base font-semibold text-gray-900">Data Referensi Marketing</h2>
              </div>
              <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">Digunakan di Form Laporan</span>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StringListEditor
                  title="Daftar Admin"
                  icon={Users}
                  items={localSettings.admins || []}
                  onChange={(items) => setLocalSettings({ ...localSettings, admins: items })}
                  placeholder="Ketik nama admin..."
                />
                <StringListEditor
                  title="Daftar Koordinator"
                  icon={Users}
                  items={localSettings.coordinators || []}
                  onChange={(items) => setLocalSettings({ ...localSettings, coordinators: items })}
                  placeholder="Ketik nama koordinator..."
                />
                <div className="md:col-span-2">
                  <StringListEditor
                    title="Akun Iklan (Ad Accounts)"
                    icon={Target}
                    items={localSettings.adAccounts || []}
                    onChange={(items) => setLocalSettings({ ...localSettings, adAccounts: items })}
                    placeholder="Ketik nama akun iklan..."
                  />
                </div>
                <div className="md:col-span-2">
                  <StringListEditor
                    title="Kampus Program Reguler"
                    icon={Target}
                    items={localSettings.campusesReguler || []}
                    onChange={(items) => setLocalSettings({ ...localSettings, campusesReguler: items })}
                    placeholder="Ketik nama kampus reguler..."
                  />
                </div>
                <div className="md:col-span-2">
                  <StringListEditor
                    title="Kampus Program RPL"
                    icon={Target}
                    items={localSettings.campusesRPL || []}
                    onChange={(items) => setLocalSettings({ ...localSettings, campusesRPL: items })}
                    placeholder="Ketik nama kampus RPL..."
                  />
                </div>
                <div className="md:col-span-2">
                  <StringListEditor
                    title="Kampus Program Akselerasi"
                    icon={Target}
                    items={localSettings.campusesAkselerasi || []}
                    onChange={(items) => setLocalSettings({ ...localSettings, campusesAkselerasi: items })}
                    placeholder="Ketik nama kampus akselerasi..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all shadow-sm ${
                isSaved 
                  ? 'bg-green-500 text-white hover:bg-green-600' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
              }`}
            >
              <Save size={20} />
              {isSaved ? 'Pengaturan Tersimpan!' : 'Simpan Semua Pengaturan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
