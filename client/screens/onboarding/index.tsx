import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAppState } from '@/contexts/AppStateContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const FEATURES = [
  {
    id: 'pose',
    title: '姿态指导',
    description: 'AI实时分析模特姿态，给出专业调整建议',
    icon: 'person',
  },
  {
    id: 'light',
    title: '光影分析',
    description: '智能预判光线条件，把握最佳拍摄时机',
    icon: 'sun',
  },
  {
    id: 'compose',
    title: '智能构图',
    description: '自动推荐构图方案，辅助取景与画面平衡',
    icon: 'shapes',
  },
  {
    id: 'filter',
    title: '智能筛选',
    description: '自动识别废片，标记优质照片',
    icon: 'wand-magic-sparkles',
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();
  const { setHasSeenOnboarding } = useAppState();
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = async () => {
    if (currentIndex < FEATURES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 完成引导，更新状态并跳转主页
      await setHasSeenOnboarding(true);
      router.replace('/(tabs)');
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  const feature = FEATURES[currentIndex];
  const isLastPage = currentIndex === FEATURES.length - 1;

  return (
    <Screen style={styles.container}>
      {/* 跳过按钮 */}
      <View style={[styles.skipContainer, { paddingTop: insets.top + 10 }]}>
        {!isLastPage && (
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipText}>跳过</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 主视觉区域 - 使用GUAN LING形象 */}
      <View style={styles.visualContainer}>
        <Image
          source={require('@/assets/guan_ling_full.png')}
          style={styles.characterImage}
          resizeMode="contain"
        />
        
        {/* 装饰元素 */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />
        <View style={styles.decorCircle3} />
      </View>

      {/* 功能介绍卡片 */}
      <View style={styles.cardContainer}>
        <View style={styles.featureCard}>
          <View style={styles.iconContainer}>
            <FontAwesome6 name={feature.icon as any} size={28} color="#fff" />
          </View>
          <Text style={styles.featureTitle}>{feature.title}</Text>
          <Text style={styles.featureDescription}>{feature.description}</Text>
        </View>
      </View>

      {/* 底部控制区 */}
      <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + 30 }]}>
        {/* 指示器 */}
        <View style={styles.indicatorContainer}>
          {FEATURES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === currentIndex && styles.indicatorActive,
              ]}
            />
          ))}
        </View>

        {/* 按钮 */}
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {isLastPage ? '开始体验' : '下一步'}
          </Text>
          {!isLastPage && (
            <FontAwesome6 name="arrow-right" size={16} color="#fff" />
          )}
        </TouchableOpacity>

        {/* 角色标识 */}
        <View style={styles.brandContainer}>
          <Image
            source={require('@/assets/guan_ling_silhouette.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandText}>GUAN LING</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  skipContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    height: 60,
  },
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  visualContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  characterImage: {
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_HEIGHT * 0.45,
    zIndex: 10,
  },
  decorCircle1: {
    position: 'absolute',
    top: '15%',
    left: '10%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(147, 112, 219, 0.3)',
  },
  decorCircle2: {
    position: 'absolute',
    top: '30%',
    right: '15%',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(64, 224, 208, 0.2)',
  },
  decorCircle3: {
    position: 'absolute',
    bottom: '25%',
    left: '20%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 182, 193, 0.3)',
  },
  cardContainer: {
    alignItems: 'center',
    marginTop: -40,
    zIndex: 20,
  },
  featureCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    width: SCREEN_WIDTH - 60,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 22,
  },
  bottomContainer: {
    alignItems: 'center',
    paddingTop: 40,
  },
  indicatorContainer: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 4,
  },
  indicatorActive: {
    width: 24,
    backgroundColor: '#fff',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    gap: 8,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    gap: 8,
  },
  brandLogo: {
    width: 24,
    height: 24,
  },
  brandText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 1,
  },
});
