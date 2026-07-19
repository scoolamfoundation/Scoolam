import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useAuth } from '@/utils/auth/useAuth';
import { Shield } from 'lucide-react-native';

const LOGO_URL =
  'https://dtvoeevhaseb5.cloudfront.net/user-uploads/b322290c-0a64-4272-b044-83fbf3d71d7e.png';

const WEB_ADMIN_URL = `${process.env.EXPO_PUBLIC_BASE_URL ?? ''}/admin/login`;

export default function Index() {
  const router = useRouter();
  const { auth, isReady, signIn, signUp } = useAuth();
  const [showButtons, setShowButtons] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    if (auth?.user) {
      router.replace('/(tabs)' as any);
    } else {
      setShowButtons(true);
    }
  }, [isReady, auth, router]);

  const openAdminPortal = () => {
    void Linking.openURL(WEB_ADMIN_URL);
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#0D4C3E',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Logo */}
      <View style={{ alignItems: 'center' }}>
        <Image
          source={{ uri: LOGO_URL }}
          style={{ width: 200, height: 200 }}
          contentFit="contain"
        />
        <Text style={{ fontSize: 32, color: '#fff', fontWeight: '800', marginTop: 8 }}>
          Scoolam
        </Text>
        <Text style={{ fontSize: 15, color: '#A7C7C1', marginTop: 6, fontWeight: '500' }}>
          Your Daily Learning App
        </Text>
      </View>

      {/* Buttons */}
      <View
        style={{ position: 'absolute', bottom: 60, width: '100%', paddingHorizontal: 30, gap: 14 }}
      >
        {!isReady ? (
          <ActivityIndicator color="#fff" size="large" />
        ) : showButtons ? (
          <>
            {/* Student Sign In */}
            <TouchableOpacity
              style={{
                backgroundColor: '#fff',
                paddingVertical: 18,
                borderRadius: 15,
                alignItems: 'center',
              }}
              onPress={() => signIn()}
            >
              <Text style={{ color: '#0D4C3E', fontSize: 17, fontWeight: '700' }}>Sign In</Text>
            </TouchableOpacity>

            {/* Create Account */}
            <TouchableOpacity
              style={{
                backgroundColor: 'transparent',
                paddingVertical: 18,
                borderRadius: 15,
                alignItems: 'center',
                borderWidth: 1.5,
                borderColor: 'rgba(255,255,255,0.6)',
              }}
              onPress={() => signUp()}
            >
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>Create Account</Text>
            </TouchableOpacity>

            {/* Admin Portal — subtle link at the bottom */}
            <TouchableOpacity
              onPress={openAdminPortal}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingVertical: 10,
                marginTop: 4,
              }}
            >
              <Shield size={14} color="rgba(255,255,255,0.45)" />
              <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13, fontWeight: '600' }}>
                Admin Portal
              </Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    </View>
  );
}
