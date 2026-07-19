'use client';
import { useEffect, useState } from 'react';
import { Save, Video, BookOpen, FileText, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface FreeLimits {
  videos_per_day: number;
  infographics_per_day: number;
  worksheets_per_day: number;
}

const LIMIT_FIELDS = [
  {
    key: 'videos_per_day' as keyof FreeLimits,
    label: 'Video Lessons per Day',
    icon: Video,
    desc: 'Max topic videos a free user can watch per day',
    color: '#3B82F6',
    bg: '#EFF6FF',
  },
  {
    key: 'infographics_per_day' as keyof FreeLimits,
    label: 'Infographics per Day',
    icon: BookOpen,
    desc: 'Max infographics a free user can view per day',
    color: '#8B5CF6',
    bg: '#EDE9FE',
  },
  {
    key: 'worksheets_per_day' as keyof FreeLimits,
    label: 'Worksheets per Day',
    icon: FileText,
    desc: 'Max worksheets a free user can download per day',
    color: '#10B981',
    bg: '#ECFDF5',
  },
];

export default function AdminSettingsPage() {
  const [limits, setLimits] = useState<FreeLimits>({
    videos_per_day: 2,
    infographics_per_day: 3,
    worksheets_per_day: 2,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        if (data.settings?.free_limits) {
          setLimits(data.settings.free_limits as FreeLimits);
        }
      }
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'free_limits', value: limits }),
    });
    setSaving(false);
    if (res.ok) toast.success('Settings saved!');
    else toast.error('Failed to save settings');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Free User Limits</h1>
        <p className="text-gray-500 text-sm mt-1">
          Configure how much content free (non-premium) users can access per day.
        </p>
      </div>

      <div className="bg-[#FEF3C7] border border-[#FCD34D] rounded-2xl p-4 flex gap-3 mb-6">
        <Info size={18} className="text-[#D97706] shrink-0 mt-0.5" />
        <p className="text-sm text-[#92400E]">
          These limits apply to <strong>free (non-premium) users only</strong>. Premium users always
          get unlimited access. Daily limits reset at midnight.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 bg-white rounded-2xl border border-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {LIMIT_FIELDS.map((field) => (
            <div
              key={field.key}
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center gap-5"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: field.bg }}
              >
                <field.icon size={24} style={{ color: field.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <Label className="font-bold text-gray-800 text-base">{field.label}</Label>
                <p className="text-sm text-gray-400 mt-0.5">{field.desc}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Input
                  type="number"
                  min={0}
                  max={999}
                  value={limits[field.key]}
                  onChange={(e) =>
                    setLimits((prev) => ({ ...prev, [field.key]: Number(e.target.value) }))
                  }
                  className="w-20 text-center text-lg font-bold"
                />
                <span className="text-gray-400 text-sm">/ day</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <Button
          className="bg-[#0D4C3E] hover:bg-[#0a3d32] gap-2 min-w-[140px]"
          onClick={() => void save()}
          disabled={saving || loading}
        >
          <Save size={16} />
          {saving ? 'Saving…' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
