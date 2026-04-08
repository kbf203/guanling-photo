import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  type: 'navigate' | 'toggle' | 'action';
  value?: boolean;
  onPress?: () => void;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  
  const [settings, setSettings] = useState({
    autoAnalyze: true,
    saveOriginal: true,
    gridLines: true,
    soundEffects: false,
    hapticFeedback: true,
  });
  
  const [aboutExpanded, setAboutExpanded] = useState(false);

  const updateSetting = (key: string, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const renderSettingItem = (item: SettingItem) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.settingItem}
        onPress={item.onPress}
        disabled={item.type === 'toggle'}
      >
        <View style={styles.settingLeft}>
          <View style={styles.settingIcon}>
            <FontAwesome6 name={item.icon as any} size={18} color="var(--accent)" />
          </View>
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>{item.title}</Text>
            {item.subtitle && (
              <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
            )}
          </View>
        </View>
        
        {item.type === 'toggle' && (
          <Switch
            value={item.value}
            onValueChange={(value) => updateSetting(item.id, value)}
            trackColor={{ false: 'var(--default)', true: 'var(--accent)' }}
            thumbColor="#fff"
          />
        )}
        
        {item.type === 'navigate' && (
          <FontAwesome6 name="chevron-right" size={16} color="var(--muted)" />
        )}
        
        {item.type === 'action' && (
          <FontAwesome6 name="chevron-right" size={16} color="var(--muted)" />
        )}
      </TouchableOpacity>
    );
  };

  const settingsList: SettingItem[] = [
    {
      id: 'autoAnalyze',
      title: '自动分析',
      subtitle: '拍照后自动进行AI分析',
      icon: 'brain',
      type: 'toggle',
      value: settings.autoAnalyze,
    },
    {
      id: 'saveOriginal',
      title: '保留原图',
      subtitle: '处理后保留未经编辑的原图',
      icon: 'image',
      type: 'toggle',
      value: settings.saveOriginal,
    },
    {
      id: 'gridLines',
      title: '构图辅助线',
      subtitle: '相机界面显示三分法网格',
      icon: 'grid-2',
      type: 'toggle',
      value: settings.gridLines,
    },
  ];

  const settingsList2: SettingItem[] = [
    {
      id: 'soundEffects',
      title: '音效提示',
      subtitle: '操作时的音效反馈',
      icon: 'volume-up',
      type: 'toggle',
      value: settings.soundEffects,
    },
    {
      id: 'hapticFeedback',
      title: '震动反馈',
      subtitle: '按钮操作的触觉反馈',
      icon: 'mobile-screen-button',
      type: 'toggle',
      value: settings.hapticFeedback,
    },
  ];

  const handleClearCache = () => {
    Alert.alert(
      '清除缓存',
      '确定要清除所有缓存数据吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清除',
          style: 'destructive',
          onPress: () => {
            Alert.alert('提示', '缓存已清除');
          },
        },
      ]
    );
  };

  const handleRateApp = () => {
    Alert.alert('感谢支持', '期待您的5星好评！');
  };

  const handlePrivacy = () => {
    Alert.alert('隐私政策', '我们高度重视您的隐私保护。\n\n• 所有照片仅在本地处理\n• AI分析在云端安全执行\n• 不会存储或分享您的照片');
  };

  return (
    <Screen style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 头部 */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Text style={styles.title}>设置</Text>
        </View>
        
        {/* 拍摄设置 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>拍摄设置</Text>
          <View style={styles.sectionContent}>
            {settingsList.map(renderSettingItem)}
          </View>
        </View>
        
        {/* 交互设置 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>交互体验</Text>
          <View style={styles.sectionContent}>
            {settingsList2.map(renderSettingItem)}
          </View>
        </View>
        
        {/* 存储设置 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>存储与缓存</Text>
          <View style={styles.sectionContent}>
            <TouchableOpacity style={styles.settingItem} onPress={handleClearCache}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <FontAwesome6 name="trash" size={18} color="var(--accent)" />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>清除缓存</Text>
                  <Text style={styles.settingSubtitle}>释放存储空间</Text>
                </View>
              </View>
              <FontAwesome6 name="chevron-right" size={16} color="var(--muted)" />
            </TouchableOpacity>
            
            <View style={styles.storageInfo}>
              <View style={styles.storageItem}>
                <Text style={styles.storageLabel}>已用空间</Text>
                <Text style={styles.storageValue}>256 MB</Text>
              </View>
              <View style={styles.storageItem}>
                <Text style={styles.storageLabel}>照片数量</Text>
                <Text style={styles.storageValue}>128 张</Text>
              </View>
            </View>
          </View>
        </View>
        
        {/* 关于 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>关于</Text>
          <View style={styles.sectionContent}>
            <TouchableOpacity style={styles.settingItem} onPress={handleRateApp}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <FontAwesome6 name="star" size={18} color="#FFD700" />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>给我们评分</Text>
                </View>
              </View>
              <FontAwesome6 name="chevron-right" size={16} color="var(--muted)" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.settingItem} onPress={handlePrivacy}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <FontAwesome6 name="shield-halved" size={18} color="var(--accent)" />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>隐私政策</Text>
                </View>
              </View>
              <FontAwesome6 name="chevron-right" size={16} color="var(--muted)" />
            </TouchableOpacity>
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <FontAwesome6 name="code" size={18} color="var(--accent)" />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>版本信息</Text>
                </View>
              </View>
              <Text style={styles.versionText}>v1.0.0</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      
      {/* 品牌信息 */}
      <View style={styles.brandSection}>
        <View style={styles.brandContent}>
          <Image
            source={require('@/assets/guan_ling_silhouette.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <View style={styles.brandTextContainer}>
            <Text style={styles.brandTitle}>GUAN LING</Text>
            <Text style={styles.brandSubtitle}>摄影AI助手</Text>
          </View>
        </View>
        <Text style={styles.copyright}>
          All Rights Reserved
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'var(--background)',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'var(--surface)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'var(--foreground)',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  sectionContent: {
    backgroundColor: 'var(--surface)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'var(--border)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'var(--default)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    color: 'var(--foreground)',
  },
  settingSubtitle: {
    fontSize: 12,
    color: 'var(--muted)',
    marginTop: 2,
  },
  storageInfo: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  storageItem: {
    alignItems: 'center',
  },
  storageLabel: {
    fontSize: 12,
    color: 'var(--muted)',
  },
  storageValue: {
    fontSize: 18,
    fontWeight: '600',
    color: 'var(--foreground)',
    marginTop: 4,
  },
  versionText: {
    fontSize: 14,
    color: 'var(--muted)',
  },
  brandSection: {
    marginTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 30,
    alignItems: 'center',
  },
  brandContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'var(--surface)',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 12,
  },
  brandLogo: {
    width: 50,
    height: 50,
  },
  brandTextContainer: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#7dd3fc', // 浅蓝色调匹配GUAN LING的发色
    letterSpacing: 2,
  },
  brandSubtitle: {
    fontSize: 13,
    color: 'var(--muted)',
    marginTop: 2,
  },
  footer: {
    paddingTop: 30,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'var(--foreground)',
  },
  footerText: {
    fontSize: 13,
    color: 'var(--muted)',
    marginTop: 4,
  },
  copyright: {
    fontSize: 11,
    color: 'var(--muted)',
    marginTop: 16,
  },
});
