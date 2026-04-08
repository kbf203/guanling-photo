import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { useFocusEffect } from 'expo-router';

interface EditPreset {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface ProcessingJob {
  id: string;
  name: string;
  status: 'pending' | 'processing' | 'done' | 'failed';
  progress: number;
  resultUri?: string;
}

const PRESETS: EditPreset[] = [
  { id: 'brightness', name: '提亮', icon: 'sun', description: '增加画面亮度' },
  { id: 'contrast', name: '对比度', icon: 'circle-half-stroke', description: '增强明暗对比' },
  { id: 'warm', name: '暖色调', icon: 'fire', description: '营造温暖氛围' },
  { id: 'cool', name: '冷色调', icon: 'snowflake', description: '清凉冷艳风格' },
  { id: 'vintage', name: '复古', icon: 'camera-retro', description: '怀旧胶片质感' },
  { id: 'portrait', name: '人像优化', icon: 'user', description: '美化肤色肤质' },
  { id: 'landscape', name: '风景增强', icon: 'mountain-sun', description: '提升自然风光' },
  { id: 'hdr', name: 'HDR效果', icon: 'wand-magic-sparkles', description: '高动态范围' },
];

export default function EditScreen() {
  const insets = useSafeAreaInsets();
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [appliedPresets, setAppliedPresets] = useState<string[]>([]);
  const [batchJobs, setBatchJobs] = useState<ProcessingJob[]>([]);

  // 选择图片
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.9,
    });
    
    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
      setProcessedImage(null);
      setAppliedPresets([]);
    }
  };

  // 拍照获取
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('权限不足', '需要相机权限才能拍照');
      return;
    }
    
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.9,
    });
    
    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
      setProcessedImage(null);
      setAppliedPresets([]);
    }
  };

  // 应用预设
  const applyPreset = async (presetId: string) => {
    if (!selectedImage) {
      Alert.alert('提示', '请先选择一张照片');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // 调用后端API进行处理
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || 'http://localhost:9091';
      const response = await fetch(`${baseUrl}/api/v1/photo/edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUri: selectedImage,
          presetId: presetId,
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setProcessedImage(result.imageUrl);
      } else {
        // 模拟处理效果
        await new Promise(resolve => setTimeout(resolve, 1000));
        setProcessedImage(selectedImage);
      }
      
      setAppliedPresets(current => [...current, presetId]);
    } catch (error) {
      console.error('处理失败:', error);
      // 模拟处理
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProcessedImage(selectedImage);
      setAppliedPresets(current => [...current, presetId]);
    } finally {
      setIsProcessing(false);
    }
  };

  // 批量处理
  const batchProcess = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('权限不足', '需要相册权限');
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.9,
      selectionLimit: 10,
    });
    
    if (!result.canceled && result.assets.length > 0) {
      const jobs: ProcessingJob[] = result.assets.map((asset, index) => ({
        id: `job_${index}`,
        name: `照片 ${index + 1}`,
        status: 'pending' as const,
        progress: 0,
      }));
      
      setBatchJobs(jobs);
      
      // 模拟批量处理
      for (let i = 0; i < jobs.length; i++) {
        setBatchJobs(current => current.map(job => 
          job.id === jobs[i].id 
            ? { ...job, status: 'processing' as const }
            : job
        ));
        
        // 模拟进度
        for (let p = 0; p <= 100; p += 20) {
          await new Promise(resolve => setTimeout(resolve, 200));
          setBatchJobs(current => current.map(job => 
            job.id === jobs[i].id 
              ? { ...job, progress: p }
              : job
          ));
        }
        
        setBatchJobs(current => current.map(job => 
          job.id === jobs[i].id 
            ? { ...job, status: 'done' as const, progress: 100, resultUri: result.assets[i].uri }
            : job
        ));
      }
      
      Alert.alert('批量处理完成', `已处理 ${jobs.length} 张照片`);
    }
  };

  // 清除选择
  const clearSelection = () => {
    setSelectedImage(null);
    setProcessedImage(null);
    setAppliedPresets([]);
  };

  // 渲染编辑卡片
  const renderEditCard = (preset: EditPreset) => {
    const isApplied = appliedPresets.includes(preset.id);
    
    return (
      <TouchableOpacity
        key={preset.id}
        style={[styles.editCard, isApplied && styles.editCardApplied]}
        onPress={() => applyPreset(preset.id)}
        disabled={isProcessing || !selectedImage}
      >
        <View style={[styles.editIcon, isApplied && styles.editIconApplied]}>
          <FontAwesome6 
            name={preset.icon as any} 
            size={20} 
            color={isApplied ? '#fff' : 'var(--accent)'} 
          />
        </View>
        <Text style={[styles.editName, isApplied && styles.editNameApplied]}>
          {preset.name}
        </Text>
        <Text style={styles.editDesc} numberOfLines={1}>
          {preset.description}
        </Text>
        {isApplied && (
          <View style={styles.appliedBadge}>
            <FontAwesome6 name="check" size={10} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    );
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
          <Text style={styles.title}>后期处理</Text>
          <Text style={styles.subtitle}>AI智能调色，一键美化</Text>
        </View>
        
        {/* 图片预览区 */}
        <View style={styles.previewSection}>
          {selectedImage ? (
            <View style={styles.previewContainer}>
              <Image 
                source={{ uri: processedImage || selectedImage }} 
                style={styles.previewImage}
                resizeMode="contain"
              />
              
              {/* 应用标签 */}
              {appliedPresets.length > 0 && (
                <View style={styles.appliedTags}>
                  {appliedPresets.map(presetId => {
                    const preset = PRESETS.find(p => p.id === presetId);
                    return preset ? (
                      <View key={presetId} style={styles.appliedTag}>
                        <Text style={styles.appliedTagText}>{preset.name}</Text>
                      </View>
                    ) : null;
                  })}
                </View>
              )}
              
              {/* 处理中遮罩 */}
              {isProcessing && (
                <View style={styles.processingOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={styles.processingText}>AI处理中...</Text>
                </View>
              )}
              
              {/* 清除按钮 */}
              <TouchableOpacity style={styles.clearButton} onPress={clearSelection}>
                <FontAwesome6 name="xmark" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.placeholderContainer}>
              <FontAwesome6 name="image" size={48} color="var(--muted)" />
              <Text style={styles.placeholderText}>选择照片开始编辑</Text>
              
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
                  <FontAwesome6 name="folder-open" size={20} color="var(--accent)" />
                  <Text style={styles.actionButtonText}>从相册选择</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
                  <FontAwesome6 name="camera" size={20} color="var(--accent)" />
                  <Text style={styles.actionButtonText}>拍照</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
        
        {/* 快捷操作 */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionButton} onPress={pickImage}>
            <FontAwesome6 name="plus" size={18} color="var(--accent)" />
            <Text style={styles.quickActionText}>添加照片</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickActionButton} onPress={batchProcess}>
            <FontAwesome6 name="layer-group" size={18} color="var(--accent)" />
            <Text style={styles.quickActionText}>批量处理</Text>
          </TouchableOpacity>
        </View>
        
        {/* 编辑预设 */}
        <View style={styles.presetsSection}>
          <Text style={styles.sectionTitle}>编辑预设</Text>
          <Text style={styles.sectionSubtitle}>点击应用AI调色效果</Text>
          
          <View style={styles.presetsGrid}>
            {PRESETS.map(renderEditCard)}
          </View>
        </View>
        
        {/* 批量任务列表 */}
        {batchJobs.length > 0 && (
          <View style={styles.batchSection}>
            <Text style={styles.sectionTitle}>批量处理进度</Text>
            
            {batchJobs.map(job => (
              <View key={job.id} style={styles.jobItem}>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobName}>{job.name}</Text>
                  <Text style={styles.jobStatus}>
                    {job.status === 'pending' && '等待中'}
                    {job.status === 'processing' && `${job.progress}%`}
                    {job.status === 'done' && '已完成'}
                    {job.status === 'failed' && '失败'}
                  </Text>
                </View>
                
                {job.status === 'processing' && (
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${job.progress}%` }]} />
                  </View>
                )}
                
                {job.status === 'done' && (
                  <FontAwesome6 name="circle-check" size={20} color="var(--success)" />
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  subtitle: {
    fontSize: 14,
    color: 'var(--muted)',
    marginTop: 4,
  },
  previewSection: {
    padding: 20,
  },
  previewContainer: {
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  appliedTags: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  appliedTag: {
    backgroundColor: 'var(--accent)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  appliedTagText: {
    color: '#fff',
    fontSize: 11,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },
  clearButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderContainer: {
    height: 250,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'var(--border)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'var(--surface)',
  },
  placeholderText: {
    marginTop: 12,
    fontSize: 16,
    color: 'var(--muted)',
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'var(--default)',
    borderRadius: 20,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 14,
    color: 'var(--accent)',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: 'var(--surface)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'var(--border)',
    gap: 8,
  },
  quickActionText: {
    fontSize: 14,
    color: 'var(--accent)',
    fontWeight: '500',
  },
  presetsSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'var(--foreground)',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: 'var(--muted)',
    marginTop: 2,
    marginBottom: 16,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  editCard: {
    width: '47%',
    padding: 16,
    backgroundColor: 'var(--surface)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'var(--border)',
  },
  editCardApplied: {
    borderColor: 'var(--accent)',
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
  },
  editIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'var(--default)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  editIconApplied: {
    backgroundColor: 'var(--accent)',
  },
  editName: {
    fontSize: 15,
    fontWeight: '600',
    color: 'var(--foreground)',
  },
  editNameApplied: {
    color: 'var(--accent)',
  },
  editDesc: {
    fontSize: 12,
    color: 'var(--muted)',
    marginTop: 4,
  },
  appliedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'var(--accent)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  batchSection: {
    padding: 20,
    marginTop: 16,
  },
  jobItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'var(--border)',
  },
  jobInfo: {
    flex: 1,
  },
  jobName: {
    fontSize: 14,
    color: 'var(--foreground)',
  },
  jobStatus: {
    fontSize: 12,
    color: 'var(--muted)',
    marginTop: 2,
  },
  progressBar: {
    width: 100,
    height: 4,
    backgroundColor: 'var(--default)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'var(--accent)',
  },
});
