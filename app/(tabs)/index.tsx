import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-8">
          {/* Hero Section */}
          <View className="items-center gap-2">
            <Text className="text-4xl font-bold text-foreground">صوت الظلام</Text>
            <Text className="text-base text-muted text-center">
              Voice Veil - لعبة رعب تعاونية
            </Text>
          </View>

          {/* Game Info Card */}
          <View className="w-full max-w-sm self-center bg-surface rounded-2xl p-6 shadow-sm border border-border">
            <Text className="text-lg font-semibold text-foreground mb-2">🎮 ابدأ اللعبة</Text>
            <Text className="text-sm text-muted leading-relaxed">
              صوتك هو سلاحك الوحيد! كشف الظلام وتجنب الوحوش باستخدام صوتك.
            </Text>
          </View>

          {/* Play Button */}
          <View className="items-center">
            <TouchableOpacity 
              className="bg-primary px-8 py-4 rounded-full active:opacity-80"
              onPress={() => router.push('/game')}
            >
              <Text className="text-background font-semibold text-lg">ابدأ اللعبة</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
