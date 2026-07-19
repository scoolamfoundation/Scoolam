import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Crown, Check, X, Lock, Zap, Star } from 'lucide-react-native';

interface Plan {
  id: number;
  name: string;
  price: number;
  billing_period: string;
  features: string[];
  is_featured: boolean;
  sort_order: number;
}

const PLAN_COLORS = [
  { accent: '#6B7280', bg: '#F9FAFB', border: '#E5E7EB', pill: '#F3F4F6', pillText: '#374151' },
  { accent: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', pill: '#DBEAFE', pillText: '#1D4ED8' },
  { accent: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', pill: '#FEF3C7', pillText: '#92400E' },
  { accent: '#10B981', bg: '#F0FDF4', border: '#A7F3D0', pill: '#D1FAE5', pillText: '#065F46' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
  topicTitle?: string;
}

export default function SubscriptionPaywall({ visible, onClose, topicTitle }: Props) {
  const insets = useSafeAreaInsets();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!visible) return;
    void (async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/subscription-plans');
        if (res.ok) {
          const data = await res.json();
          setPlans(data.plans ?? []);
        }
      } catch {
        /* fallback to empty */
      } finally {
        setLoading(false);
      }
    })();
  }, [visible]);

  const handlePlanPress = (plan: Plan) => {
    if (plan.price === 0) return;
    Alert.alert('Coming Soon', 'Subscriptions will be available very soon. Stay tuned! 🚀');
  };

  const BILLING_LABELS: Record<string, string> = {
    forever: 'Free forever',
    month: '/mo',
    year: '/yr',
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: '#0D4C3E' }}>
        {/* ── Top decorative header ── */}
        <View
          style={{
            paddingTop: insets.top + 16,
            paddingHorizontal: 24,
            paddingBottom: 28,
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            onPress={onClose}
            style={{
              position: 'absolute',
              top: insets.top + 12,
              right: 20,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.15)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} color="#fff" />
          </TouchableOpacity>

          {/* Crown icon */}
          <View
            style={{
              width: 68,
              height: 68,
              borderRadius: 34,
              backgroundColor: '#FCD34D',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              shadowColor: '#FCD34D',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.5,
              shadowRadius: 16,
            }}
          >
            <Crown size={34} color="#78350F" />
          </View>

          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900', textAlign: 'center' }}>
            Scoolam Pro
          </Text>
          <Text
            style={{
              color: 'rgba(255,255,255,0.7)',
              fontSize: 15,
              textAlign: 'center',
              marginTop: 8,
              lineHeight: 22,
              maxWidth: 280,
            }}
          >
            {topicTitle ? `"${topicTitle}" is premium content.` : 'Unlock unlimited learning.'}
            {'\n'}Upgrade to access all topics.
          </Text>

          {/* Lock badge row */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginTop: 14,
              backgroundColor: 'rgba(255,255,255,0.12)',
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
            }}
          >
            <Lock size={13} color="#FCD34D" />
            <Text style={{ color: '#FCD34D', fontSize: 12, fontWeight: '700' }}>
              PREMIUM CONTENT
            </Text>
          </View>
        </View>

        {/* ── Plans card area ── */}
        <View
          style={{
            flex: 1,
            backgroundColor: '#F9FAFB',
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
          }}
        >
          <ScrollView
            contentContainerStyle={{
              padding: 20,
              paddingBottom: insets.bottom + 30,
            }}
            showsVerticalScrollIndicator={false}
          >
            {/* Section label */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <Zap size={16} color="#0D4C3E" />
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#111827' }}>
                Choose a Plan
              </Text>
            </View>

            {loading ? (
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <ActivityIndicator color="#0D4C3E" size="large" />
                <Text style={{ color: '#9CA3AF', marginTop: 12, fontSize: 14 }}>
                  Loading plans…
                </Text>
              </View>
            ) : (
              <View style={{ gap: 14 }}>
                {plans.map((plan, idx) => {
                  const colors = PLAN_COLORS[idx % PLAN_COLORS.length];
                  const isFree = plan.price === 0;
                  const label =
                    plan.price === 0
                      ? 'Free'
                      : `$${plan.price}${BILLING_LABELS[plan.billing_period] ? ' ' + BILLING_LABELS[plan.billing_period] : ''}`;

                  return (
                    <TouchableOpacity
                      key={plan.id}
                      activeOpacity={isFree ? 1 : 0.85}
                      onPress={() => handlePlanPress(plan)}
                      style={{
                        backgroundColor: '#fff',
                        borderRadius: 22,
                        borderWidth: plan.is_featured ? 2.5 : 1.5,
                        borderColor: plan.is_featured ? colors.accent : colors.border,
                        overflow: 'hidden',
                        shadowColor: plan.is_featured ? colors.accent : '#000',
                        shadowOffset: { width: 0, height: plan.is_featured ? 8 : 2 },
                        shadowOpacity: plan.is_featured ? 0.2 : 0.06,
                        shadowRadius: plan.is_featured ? 16 : 6,
                        elevation: plan.is_featured ? 6 : 2,
                      }}
                    >
                      {/* Featured badge */}
                      {plan.is_featured && (
                        <View
                          style={{
                            backgroundColor: colors.accent,
                            paddingVertical: 6,
                            alignItems: 'center',
                            flexDirection: 'row',
                            justifyContent: 'center',
                            gap: 6,
                          }}
                        >
                          <Star size={12} color="#fff" fill="#fff" />
                          <Text
                            style={{
                              color: '#fff',
                              fontSize: 11,
                              fontWeight: '800',
                              letterSpacing: 0.8,
                            }}
                          >
                            MOST POPULAR
                          </Text>
                        </View>
                      )}

                      <View style={{ padding: 18 }}>
                        {/* Plan name + price */}
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 14,
                          }}
                        >
                          <View>
                            <Text style={{ fontSize: 18, fontWeight: '800', color: '#111827' }}>
                              {plan.name}
                            </Text>
                            <Text
                              style={{
                                fontSize: 13,
                                color: '#9CA3AF',
                                marginTop: 2,
                                fontWeight: '500',
                              }}
                            >
                              {plan.billing_period === 'forever'
                                ? 'Always free'
                                : plan.billing_period === 'month'
                                  ? 'Billed monthly'
                                  : 'Billed yearly'}
                            </Text>
                          </View>
                          <View
                            style={{
                              backgroundColor: colors.pill,
                              paddingHorizontal: 14,
                              paddingVertical: 8,
                              borderRadius: 14,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 18,
                                fontWeight: '900',
                                color: colors.pillText,
                              }}
                            >
                              {label}
                            </Text>
                          </View>
                        </View>

                        {/* Features */}
                        <View style={{ gap: 8 }}>
                          {(plan.features ?? []).map((feature, fi) => (
                            <View
                              key={fi}
                              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}
                            >
                              <View
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: 10,
                                  backgroundColor: isFree ? '#F3F4F6' : colors.bg,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  marginTop: 1,
                                  flexShrink: 0,
                                }}
                              >
                                <Check size={12} color={isFree ? '#9CA3AF' : colors.accent} />
                              </View>
                              <Text
                                style={{
                                  flex: 1,
                                  fontSize: 13,
                                  color: isFree ? '#6B7280' : '#374151',
                                  lineHeight: 19,
                                  fontWeight: '500',
                                }}
                              >
                                {feature}
                              </Text>
                            </View>
                          ))}
                        </View>

                        {/* CTA button */}
                        {!isFree && (
                          <View
                            style={{
                              marginTop: 18,
                              backgroundColor: colors.accent,
                              borderRadius: 14,
                              paddingVertical: 14,
                              alignItems: 'center',
                            }}
                          >
                            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>
                              Get {plan.name} — Coming Soon
                            </Text>
                          </View>
                        )}
                        {isFree && (
                          <View
                            style={{
                              marginTop: 18,
                              backgroundColor: '#F3F4F6',
                              borderRadius: 14,
                              paddingVertical: 14,
                              alignItems: 'center',
                            }}
                          >
                            <Text style={{ color: '#9CA3AF', fontWeight: '700', fontSize: 15 }}>
                              Current Plan
                            </Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <Text
              style={{
                textAlign: 'center',
                color: '#9CA3AF',
                fontSize: 11,
                marginTop: 20,
                lineHeight: 16,
              }}
            >
              Cancel anytime. Prices in USD.{'\n'}Subscriptions managed through the App Store.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
