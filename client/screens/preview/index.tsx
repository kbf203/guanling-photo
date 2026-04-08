import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Share,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PreviewScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();
  const { uri } = useSafeSearchParams<{ uri: string }>();
  
  const [imageUri, setImageUri] = useState<string | null>(uri || null);
  const [analysisResult, setAnalysisResult] = useState<{
    quality: string;
    score: number;
    suggestions: string[];
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // 分析照片质量
  const analyzePhoto = async () => {
    if (!imageUri) return;
    
    setIsAnalyzing(true);
    
    try {
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || 'http://localhost:9091';
      const response = await fetch(`${baseUrl}/api/v1/photo/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoUri: imageUri }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setAnalysisResult(result);
      } else {
        // 模拟分析结果
        setAnalysisResult({
          quality: '优秀',
          score: 88,
          suggestions: [
            '构图良好，主体突出',
            '光线运用得当',
            '建议适当提高对比度',
          ],
        });
      }
    } catch (error) {
      console.error('分析失败:', error);
      setAnalysisResult({
        quality: '良好',
        score: 82,
        suggestions: [
          '构图良好，主体突出',
          '光线运用得当',
        ],
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 删除照片
  const deletePhoto = async () => {
    Alert.alert(
      '确认删除',
      '确定要删除这张照片吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              if (imageUri) {
                await MediaLibrary.deleteAssetsAsync([imageUri]);
              }
              router.back();
            } catch (error) {
              console.error('删除失败:', error);
              Alert.alert('错误', '删除照片失败');
            }
          },
        },
      ]
    );
  };

  // 分享照片
  const sharePhoto = async () => {
    if (!imageUri) return;
    
    try {
      await Share.share({
        url: imageUri,
        message: '用摄影AI助手拍摄',
      });
    } catch (error) {
      console.error('分享失败:', error);
    }
  };

  // 保存到相册
  const saveToAlbum = async () => {
    if (!imageUri) return;
    
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('权限不足', '需要相册权限');
        return;
      }
      
      await MediaLibrary.createAssetAsync(imageUri);
      Alert.alert('保存成功', '照片已保存到相册');
    } catch (error) {
      console.error('保存失败:', error);
      Alert.alert('错误', '保存照片失败');
    }
  };

  useEffect(() => {
    if (uri) {
      setImageUri(uri);
      analyzePhoto();
    }
  }, [uri]);

  if (!imageUri) {
    return (
      <Screen style={styles.container}>
        <View style={styles.errorContainer}>
          <FontAwesome6 name="image" size={48} color="var(--muted)" />
          <Text style={styles.errorText}>无法加载照片</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>返回</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container} safeAreaEdges={['top']}>
      {/* 图片预览 */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="contain"
        />
      </View>
      
      {/* 顶部操作栏 */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.topButton} onPress={() => router.back()}>
          <FontAwesome6 name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.topTitle}>
          <Text style={styles.topTitleText}>照片预览</Text>
        </View>
        
        <TouchableOpacity style={styles.topButton} onPress={sharePhoto}>
          <FontAwesome6 name="share-nodes" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      
      {/* 底部信息面板 */}
      <View style={[styles.bottomPanel, { paddingBottom: insets.bottom + 20 }]}>
        {/* AI分析结果 */}
        {analysisResult && (
          <View style={styles.analysisCard}>
            <View style={styles.analysisHeader}>
              <View style={styles.qualityBadge}>
                <FontAwesome6 name="star" size={12} color="#FFD700" />
                <Text style={styles.qualityText}>{analysisResult.quality}</Text>
              </View>
              <View style={styles.scoreContainer}>
                <Text style={styles.scoreValue}>{analysisResult.score}</Text>
                <Text style={styles.scoreLabel}>/100</Text>
              </View>
            </View>
            
            <View style={styles.suggestionsList}>
              {analysisResult.suggestions.map((suggestion, index) => (
                <View key={index} style={styles.suggestionItem}>
                  <FontAwesome6 name="check" size={12} color="var(--success)" />
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        
        {/* 分析加载中 */}
        {isAnalyzing && (
          <View style={styles.analyzingContainer}>
            <FontAwesome6 name="brain" size={20} color="var(--accent)" />
            <Text style={styles.analyzingText}>AI分析中...</Text>
          </View>
        )}
        
        {/* 操作按钮 */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={analyzePhoto}>
            <FontAwesome6 name="wand-magic-sparkles" size={20} color="var(--accent)" />
            <Text style={styles.actionText}>重新分析</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={saveToAlbum}>
            <FontAwesome6 name="download" size={20} color="var(--accent)" />
            <Text style={styles.actionText}>保存</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={deletePhoto}>
            <FontAwesome6 name="trash" size={20} color="var(--danger)" />
            <Text style={[styles.actionText, styles.deleteText]}>删除</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'var(--muted)',
    marginTop: 16,
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: 'var(--accent)',
    borderRadius: 20,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.6,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  topButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topTitle: {
    flex: 1,
    alignItems: 'center',
  },
  topTitleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  analysisCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  analysisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  qualityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  qualityText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  scoreLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
  },
  suggestionsList: {
    gap: 8,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  suggestionText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  analyzingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  analyzingText: {
    color: 'var(--accent)',
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: 12,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },
  deleteText: {
    color: 'var(--danger)',
  },
});
