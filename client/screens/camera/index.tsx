import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { useSafeRouter } from '@/hooks/useSafeRouter';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AnalysisResult {
  pose: string;
  lighting: string;
  composition: string;
  suggestion: string;
}

interface AIMode {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
}

export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();
  
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<'off' | 'on' | 'auto'>('off');
  const [isCapturing, setIsCapturing] = useState(false);
  
  // AI分析状态
  const [currentMode, setCurrentMode] = useState<string>('pose');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastCapturedUri, setLastCapturedUri] = useState<string | null>(null);
  
  // AI模式配置
  const [aiModes] = useState<AIMode[]>([
    { id: 'pose', name: '姿态指导', icon: 'person', enabled: true },
    { id: 'lighting', name: '光影分析', icon: 'sun', enabled: true },
    { id: 'composition', name: '智能构图', icon: 'shapes', enabled: true },
    { id: 'preview', name: '效果预判', icon: 'wand-magic-sparkles', enabled: true },
  ]);
  
  const [activeModes, setActiveModes] = useState<string[]>(['pose']);

  // 请求权限
  useEffect(() => {
    const requestPermissions = async () => {
      if (!cameraPermission?.granted) {
        await requestCameraPermission();
      }
      if (!micPermission?.granted) {
        await requestMicPermission();
      }
      if (!mediaPermission?.granted) {
        await requestMediaPermission();
      }
    };
    requestPermissions();
  }, []);

  // 模拟AI分析（实际应用中会调用后端API）
  const performAIAnalysis = useCallback(async (imageUri: string) => {
    setIsAnalyzing(true);
    
    try {
      // 调用后端API进行AI分析
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || 'http://localhost:9091';
      const response = await fetch(`${baseUrl}/api/v1/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUri: imageUri,
          modes: activeModes,
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setAnalysisResult(result);
      } else {
        // 模拟数据（当后端不可用时）
        setAnalysisResult({
          pose: activeModes.includes('pose') 
            ? '模特身体略微侧向镜头，建议将身体转正15度，肩膀与相机平行，这样更能展现身材线条。头部稍微抬起，下巴微收，眼神更显自信。' 
            : '',
          lighting: activeModes.includes('lighting')
            ? '当前光线为侧逆光，光线角度约45度，色温偏暖(5500K)。建议等待光线更柔和时拍摄，或使用反光板补光。当前光影效果适合拍出轮廓感。'
            : '',
          composition: activeModes.includes('composition')
            ? '建议使用三分法构图，将模特眼睛置于画面上1/3处。当前画面稍显拥挤，建议后退1-2米，让背景有更多呼吸空间。'
            : '',
          suggestion: '综合建议：当前光线和构图都较好，可以尝试低角度仰拍，能更好地展现模特气质。',
        });
      }
    } catch (error) {
      console.error('AI分析失败:', error);
      // 使用模拟数据
      setAnalysisResult({
        pose: '模特身体略微侧向镜头，建议将身体转正15度，肩膀与相机平行，这样更能展现身材线条。头部稍微抬起，下巴微收，眼神更显自信。',
        lighting: '当前光线为侧逆光，光线角度约45度，色温偏暖(5500K)。建议等待光线更柔和时拍摄，或使用反光板补光。',
        composition: '建议使用三分法构图，将模特眼睛置于画面上1/3处。当前画面稍显拥挤，建议后退1-2米，让背景有更多呼吸空间。',
        suggestion: '综合建议：当前光线和构图都较好，可以尝试低角度仰拍，能更好地展现模特气质。',
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [activeModes]);

  // 拍照
  const takePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;
    
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        skipProcessing: false,
      });
      
      if (photo?.uri) {
        setLastCapturedUri(photo.uri);
        
        // 保存到相册
        if (mediaPermission?.granted) {
          await MediaLibrary.createAssetAsync(photo.uri);
        }
        
        // 执行AI分析
        await performAIAnalysis(photo.uri);
      }
    } catch (error) {
      console.error('拍照失败:', error);
      Alert.alert('错误', '拍照失败，请重试');
    } finally {
      setIsCapturing(false);
    }
  };

  // 切换相机方向
  const toggleFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  // 切换闪光灯模式
  const toggleFlash = () => {
    setFlash(current => {
      if (current === 'off') return 'on';
      if (current === 'on') return 'auto';
      return 'off';
    });
  };

  // 切换AI模式
  const toggleAIMode = (modeId: string) => {
    setActiveModes(current => {
      if (current.includes(modeId)) {
        return current.filter(id => id !== modeId);
      }
      return [...current, modeId];
    });
  };

  // 获取闪光灯图标
  const getFlashIcon = () => {
    switch (flash) {
      case 'on': return 'bolt';
      case 'auto': return 'bolt-half';
      default: return 'bolt-slash';
    }
  };

  // 权限未授予时显示请求界面
  if (!cameraPermission?.granted || !micPermission?.granted) {
    return (
      <Screen style={styles.permissionContainer}>
        <FontAwesome6 name="camera" size={64} color="var(--accent)" />
        <Text style={styles.permissionTitle}>需要相机权限</Text>
        <Text style={styles.permissionText}>
          摄影AI助手需要访问您的相机来提供智能拍摄指导
        </Text>
        <TouchableOpacity 
          style={styles.permissionButton}
          onPress={() => {
            requestCameraPermission();
            requestMicPermission();
          }}
        >
          <Text style={styles.permissionButtonText}>授予权限</Text>
        </TouchableOpacity>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container} safeAreaEdges={['top']}>
      {/* 相机预览 */}
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          flash={flash}
        >
          {/* AI分析叠加层 */}
          <View style={styles.analysisOverlay}>
            {/* 构图辅助线 */}
            <View style={styles.gridLines}>
              <View style={styles.gridLineH1} />
              <View style={styles.gridLineH2} />
              <View style={styles.gridLineV1} />
              <View style={styles.gridLineV2} />
            </View>
          </View>
        </CameraView>
        
        {/* 顶部控制栏 */}
        <View style={[styles.topControls, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={styles.topButton} onPress={toggleFlash}>
            <FontAwesome6 name={getFlashIcon() as any} size={20} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.modeIndicator}>
            <Text style={styles.modeText}>
              {activeModes.map(id => aiModes.find(m => m.id === id)?.name).join(' + ')}
            </Text>
          </View>
          
          <TouchableOpacity style={styles.topButton} onPress={toggleFacing}>
            <FontAwesome6 name="rotate" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
        
        {/* AI分析结果面板 */}
        {analysisResult && (
          <View style={styles.analysisPanel}>
            <ScrollView 
              style={styles.analysisScroll}
              showsVerticalScrollIndicator={false}
            >
              {activeModes.includes('pose') && analysisResult.pose && (
                <View style={styles.analysisItem}>
                  <View style={styles.analysisItemHeader}>
                    <FontAwesome6 name="person" size={16} color="var(--accent)" />
                    <Text style={styles.analysisLabel}>姿态指导</Text>
                  </View>
                  <Text style={styles.analysisText}>{analysisResult.pose}</Text>
                </View>
              )}
              
              {activeModes.includes('lighting') && analysisResult.lighting && (
                <View style={styles.analysisItem}>
                  <View style={styles.analysisItemHeader}>
                    <FontAwesome6 name="sun" size={16} color="#FFD700" />
                    <Text style={styles.analysisLabel}>光影分析</Text>
                  </View>
                  <Text style={styles.analysisText}>{analysisResult.lighting}</Text>
                </View>
              )}
              
              {activeModes.includes('composition') && analysisResult.composition && (
                <View style={styles.analysisItem}>
                  <View style={styles.analysisItemHeader}>
                    <FontAwesome6 name="shapes" size={16} color="#00CED1" />
                    <Text style={styles.analysisLabel}>智能构图</Text>
                  </View>
                  <Text style={styles.analysisText}>{analysisResult.composition}</Text>
                </View>
              )}
              
              {analysisResult.suggestion && (
                <View style={[styles.analysisItem, styles.suggestionItem]}>
                  <View style={styles.analysisItemHeader}>
                    <FontAwesome6 name="lightbulb" size={16} color="#FFA500" />
                    <Text style={styles.analysisLabel}>综合建议</Text>
                  </View>
                  <Text style={styles.analysisText}>{analysisResult.suggestion}</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
        
        {/* 分析加载中 */}
        {isAnalyzing && (
          <View style={styles.analyzingOverlay}>
            <View style={styles.analyzingBox}>
              <FontAwesome6 name="brain" size={24} color="var(--accent)" />
              <Text style={styles.analyzingText}>AI分析中...</Text>
            </View>
          </View>
        )}
        
        {/* 底部控制区域 */}
        <View style={[styles.bottomControls, { paddingBottom: insets.bottom + 80 }]}>
          {/* AI模式选择 */}
          <View style={styles.aiModeSelector}>
            {aiModes.map(mode => (
              <TouchableOpacity
                key={mode.id}
                style={[
                  styles.aiModeButton,
                  activeModes.includes(mode.id) && styles.aiModeButtonActive
                ]}
                onPress={() => toggleAIMode(mode.id)}
              >
                <FontAwesome6 
                  name={mode.icon as any} 
                  size={14} 
                  color={activeModes.includes(mode.id) ? '#fff' : '#666'} 
                />
                <Text style={[
                  styles.aiModeText,
                  activeModes.includes(mode.id) && styles.aiModeTextActive
                ]}>
                  {mode.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* 拍摄控制 */}
          <View style={styles.captureControls}>
            {/* 缩略图预览 */}
            <TouchableOpacity 
              style={styles.thumbnailButton}
              onPress={() => lastCapturedUri && router.push('/preview', { uri: lastCapturedUri })}
            >
              {lastCapturedUri ? (
                <Image source={{ uri: lastCapturedUri }} style={styles.thumbnail} />
              ) : (
                <View style={styles.thumbnailPlaceholder}>
                  <FontAwesome6 name="image" size={16} color="#666" />
                </View>
              )}
            </TouchableOpacity>
            
            {/* 拍摄按钮 */}
            <TouchableOpacity 
              style={styles.captureButton}
              onPress={takePhoto}
              disabled={isCapturing}
            >
              <View style={[
                styles.captureButtonInner,
                isCapturing && styles.captureButtonCapturing
              ]}>
                {isCapturing ? (
                  <FontAwesome6 name="spinner" size={24} color="#fff" />
                ) : (
                  <FontAwesome6 name="camera" size={24} color="#fff" />
                )}
              </View>
            </TouchableOpacity>
            
            {/* 占位保持对称 */}
            <View style={styles.placeholder} />
          </View>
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
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'var(--background)',
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    color: 'var(--foreground)',
  },
  permissionText: {
    fontSize: 14,
    color: 'var(--muted)',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: 'var(--accent)',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  analysisOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridLines: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridLineH1: {
    position: 'absolute',
    top: '33.33%',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  gridLineH2: {
    position: 'absolute',
    top: '66.66%',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  gridLineV1: {
    position: 'absolute',
    left: '33.33%',
    height: '100%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  gridLineV2: {
    position: 'absolute',
    left: '66.66%',
    height: '100%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeIndicator: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  analysisPanel: {
    position: 'absolute',
    top: 100,
    right: 10,
    width: SCREEN_WIDTH * 0.45,
    maxHeight: SCREEN_HEIGHT * 0.4,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: 16,
    padding: 12,
  },
  analysisScroll: {
    flex: 1,
  },
  analysisItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  suggestionItem: {
    borderBottomWidth: 0,
    marginBottom: 0,
    paddingBottom: 0,
  },
  analysisItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  analysisLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  analysisText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    lineHeight: 16,
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  analyzingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  analyzingText: {
    marginLeft: 10,
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  aiModeSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    marginBottom: 20,
    gap: 8,
  },
  aiModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  aiModeButtonActive: {
    backgroundColor: 'var(--accent)',
  },
  aiModeText: {
    marginLeft: 4,
    fontSize: 11,
    color: '#666',
  },
  aiModeTextActive: {
    color: '#fff',
  },
  captureControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 10,
  },
  thumbnailButton: {
    width: 50,
    height: 50,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#fff',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonCapturing: {
    backgroundColor: 'var(--accent)',
  },
  placeholder: {
    width: 50,
    height: 50,
  },
});
