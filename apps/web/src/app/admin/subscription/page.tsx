'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2, Star, Check, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface Plan {
  id: number;
  name: string;
  price: number;
  billing_period: string;
  features: string[];
  is_featured: boolean;
  sort_order: number;
}

const PERIOD_LABELS: Record<string, string> = {
  forever: 'Free forever',
  month: '/ month',
  year: '/ year',
};

const PLAN_COLORS = ['#6B7280', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6'];

function PlanCard({
  plan,
  colorIdx,
  onEdit,
  onDelete,
}: {
  plan: Plan;
  colorIdx: number;
  onEdit: (p: Plan) => void;
  onDelete: (id: number) => void;
}) {
  const color = PLAN_COLORS[colorIdx % PLAN_COLORS.length];
  return (
    <div
      className="bg-white rounded-2xl border-2 overflow-hidden shadow-sm relative"
      style={{ borderColor: plan.is_featured ? color : '#E5E7EB' }}
    >
      {plan.is_featured && (
        <div
          className="text-white text-xs font-bold py-1.5 text-center tracking-wider"
          style={{ backgroundColor: color }}
        >
          ⭐ MOST POPULAR
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
            <p className="text-3xl font-black mt-1" style={{ color }}>
              {plan.price === 0 ? 'Free' : `$${plan.price}`}
              {plan.price > 0 && (
                <span className="text-sm font-normal text-gray-400 ml-1">
                  {PERIOD_LABELS[plan.billing_period] ?? `/ ${plan.billing_period}`}
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" className="gap-1" onClick={() => onEdit(plan)}>
              <Pencil size={12} /> Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1 text-red-500 border-red-200 hover:bg-red-50"
              onClick={() => onDelete(plan.id)}
            >
              <Trash2 size={12} />
            </Button>
          </div>
        </div>
        <ul className="space-y-2 mt-4">
          {(plan.features ?? []).map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
              <Check size={14} className="mt-0.5 shrink-0" style={{ color }} />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PlanEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<Plan>;
  onSave: (data: Omit<Plan, 'id' | 'created_at'>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [price, setPrice] = useState(String(initial?.price ?? 0));
  const [period, setPeriod] = useState(initial?.billing_period ?? 'month');
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [features, setFeatures] = useState<string[]>(initial?.features ?? ['']);
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));

  return (
    <div className="bg-white rounded-2xl border-2 border-[#0D4C3E] p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">{initial?.id ? 'Edit Plan' : 'New Plan'}</h3>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Label className="mb-1 block">Plan Name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Premium"
          />
        </div>
        <div>
          <Label className="mb-1 block">Price (USD)</Label>
          <Input
            type="number"
            min={0}
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <Label className="mb-1 block">Billing Period</Label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
          >
            <option value="forever">Free forever</option>
            <option value="month">Monthly</option>
            <option value="year">Yearly</option>
          </select>
        </div>
        <div>
          <Label className="mb-1 block">Display Order</Label>
          <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        </div>
      </div>
      <div className="flex items-center justify-between border border-gray-100 rounded-xl p-3 mb-4">
        <div>
          <p className="font-semibold text-gray-700 text-sm">Mark as "Most Popular"</p>
          <p className="text-xs text-gray-400">Shows a highlighted badge on this plan</p>
        </div>
        <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
      </div>
      <div className="mb-4">
        <Label className="mb-2 block">Features</Label>
        <div className="space-y-2">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={f}
                onChange={(e) => {
                  const next = [...features];
                  next[i] = e.target.value;
                  setFeatures(next);
                }}
                placeholder={`Feature ${i + 1}`}
              />
              {features.length > 1 && (
                <button
                  onClick={() => setFeatures((prev) => prev.filter((_, idx) => idx !== i))}
                  className="text-gray-300 hover:text-red-500"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-2 gap-1"
          onClick={() => setFeatures((prev) => [...prev, ''])}
        >
          <Plus size={13} /> Add Feature
        </Button>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          className="bg-[#0D4C3E] hover:bg-[#0a3d32]"
          onClick={() =>
            onSave({
              name,
              price: parseFloat(price) || 0,
              billing_period: period,
              features: features.filter((f) => f.trim()),
              is_featured: isFeatured,
              sort_order: parseInt(sortOrder) || 0,
            })
          }
        >
          Save Plan
        </Button>
      </div>
    </div>
  );
}

export default function ManageSubscriptionPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Plan | null | 'new'>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/admin/subscription');
    if (res.ok) {
      const data = await res.json();
      setPlans(data.plans ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (data: Omit<Plan, 'id' | 'created_at'>) => {
    if (editing === 'new') {
      const res = await fetch('/api/admin/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success('Plan created!');
        setEditing(null);
        await load();
      } else toast.error('Failed to create plan');
    } else if (editing && editing !== 'new') {
      const res = await fetch(`/api/admin/subscription/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success('Plan updated!');
        setEditing(null);
        await load();
      } else toast.error('Failed to update plan');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this plan?')) return;
    await fetch(`/api/admin/subscription/${id}`, { method: 'DELETE' });
    await load();
    toast.success('Plan deleted');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Subscription Plans</h1>
          <p className="text-gray-500 text-sm mt-1">
            Configure the plans shown on the subscription screen in the mobile app.
          </p>
        </div>
        <Button className="bg-[#0D4C3E] hover:bg-[#0a3d32] gap-2" onClick={() => setEditing('new')}>
          <Plus size={16} /> Add Plan
        </Button>
      </div>

      <div className="bg-[#F0FDF4] border border-[#86EFAC] rounded-2xl p-4 flex gap-3 mb-6">
        <Star size={18} className="text-[#16A34A] shrink-0 mt-0.5" />
        <p className="text-sm text-[#166534]">
          All subscription buttons in the app currently show <strong>"Coming Soon"</strong>. These
          plans define what users see — you can configure names, pricing, and features here.
        </p>
      </div>

      {editing && (
        <div className="mb-6">
          <PlanEditor
            initial={editing === 'new' ? undefined : editing}
            onSave={(data) => void handleSave(data)}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-64 bg-white rounded-2xl border border-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Star className="mx-auto mb-3" size={40} />
          <p className="font-semibold">No plans yet</p>
          <p className="text-sm mt-1">Add your first subscription plan above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              colorIdx={i}
              onEdit={(p) => setEditing(p)}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
