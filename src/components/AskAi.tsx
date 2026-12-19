import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, Modal, Pressable, Share, TextInput, View } from 'react-native';
import { shadow, useTheme } from '../lib/theme';
import { Text } from './Text';

/**
 * „Zapytaj AI”: otwiera darmowy czat AI (ChatGPT w przeglądarce lub aplikacji)
 * albo udostępnia pytanie do dowolnej aplikacji AI w telefonie (np. Gemini). Bez kluczy i opłat w aplikacji.
 */
export function AskAi({ question, label = 'Zapytaj AI', compact }: { question: string; label?: string; compact?: boolean }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(question);

  const show = () => {
    setQ(question);
    setOpen(true);
  };
  const chatgpt = () => {
    setOpen(false);
    Linking.openURL('https://chatgpt.com/?q=' + encodeURIComponent(q)).catch(() => {});
  };
  const other = () => {
    setOpen(false);
    Share.share({ message: q }).catch(() => {});
  };

  return (
    <>
      <Pressable
        onPress={show}
        accessibilityRole="button"
        style={({ pressed }) => [
          { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: compact ? 40 : 46, paddingHorizontal: 14, borderRadius: 14, backgroundColor: t.sand, transform: [{ scale: pressed ? 0.97 : 1 }] },
          compact ? null : { flexGrow: 1, flexBasis: 0 },
        ]}
      >
        <Ionicons name="sparkles" size={18} color={t.warn} />
        <Text style={{ color: t.ink, fontWeight: '800', fontSize: 15 }}>{label}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.45)', justifyContent: 'flex-end' }} onPress={() => setOpen(false)}>
          <Pressable onPress={() => {}} style={[{ backgroundColor: t.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 34, gap: 12 }, shadow(3)]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="sparkles" size={24} color={t.warn} />
              <Text style={{ color: t.ink, fontSize: 22, fontWeight: '900' }}>Zapytaj AI</Text>
            </View>
            <Text style={{ color: t.mute, fontSize: 15 }}>Możesz zmienić pytanie. Odpowie darmowy czat AI w osobnej aplikacji.</Text>
            <TextInput
              value={q}
              onChangeText={setQ}
              multiline
              style={{ minHeight: 110, maxHeight: 220, borderRadius: 16, padding: 14, fontSize: 16, color: t.ink, backgroundColor: t.soft, textAlignVertical: 'top', fontFamily: 'Nunito_600SemiBold' }}
            />
            <Pressable onPress={chatgpt} accessibilityRole="button" style={[{ minHeight: 54, borderRadius: 16, backgroundColor: t.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, shadow(1)]}>
              <Ionicons name="chatbubble-ellipses" size={20} color={t.bg} />
              <Text style={{ color: t.bg, fontSize: 17, fontWeight: '800' }}>Zapytaj w ChatGPT</Text>
            </Pressable>
            <Pressable onPress={other} accessibilityRole="button" style={{ minHeight: 54, borderRadius: 16, borderWidth: 1.5, borderColor: t.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Ionicons name="share-social" size={20} color={t.ink} />
              <Text style={{ color: t.ink, fontSize: 17, fontWeight: '800' }}>Wyślij do Gemini lub innej aplikacji</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
