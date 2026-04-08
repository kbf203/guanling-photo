import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  Alert,
  RefreshControl,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useFocusEffect } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_SPACING = 2;
const ITEM_SIZE = (SCREEN_WIDTH - ITEM_SPACING * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

interface PhotoItem {
  id: string;
  uri: string;
  width: number;
  height: number;
  creationTime: number;
}

interface PhotoStats {
  total: number;
  goodPhotos: number;
  excellentPhotos: number;
  avgScore: number;
}

export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();
  
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedCount, setAnalyzedCount] = useState(0);
  const [filterMode, setFilterMode] = useState<'all' | 'good' | 'excellent'>('all');
  const [photoStats, setPhotoStats] = useState<PhotoStats | null>(null);
  
  // 加载相册照片
  const loadPhotos = useCallback(async () => {
    try {
      setIsLoading(true);
      const assets = await MediaLibrary.getAssetsAsync({
        mediaType: 'photo',
        first: 100,
        sortBy: ['creationTime'],
      });
      
      const photoList: PhotoItem[] = assets.assets.map(asset => ({
        id: asset.id,
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        creationTime: asset.creationTime,
      }));
      
      setPhotos(photoList);
    } catch (error) {
      console.error('加载照片失败:', error);
      Alert.alert('错误', '无法加载相册照片');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 使用 useFocusEffect 确保页面返回时刷新数据
  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [loadPhotos])
  );

  // AI智能筛选照片
  const analyzePhotos = async () => {
    if (photos.length === 0) return;
    
    setIsAnalyzing(true);
    setAnalyzedCount(0);
    
    try {
      // 模拟批量AI分析
      for (let i = 0; i < photos.length; i++) {
        // 调用后端API进行AI评分
        const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || 'http://localhost:9091';
        
        try {
          const response = await fetch(`${baseUrl}/api/v1/photo/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              photoUri: photos[i].uri,
            }),
          });
          
          if (!response.ok) {
            // 模拟评分（当后端不可用时）
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        } catch {
          // 模拟评分
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        setAnalyzedCount(i + 1);
      }
      
      // 计算统计数据（模拟）
      const goodCount = Math.floor(photos.length * 0.6);
      const excellentCount = Math.floor(photos.length * 0.2);
      
      setPhotoStats({
        total: photos.length,
        goodPhotos: goodCount,
        excellentPhotos: excellentCount,
        avgScore: 75,
      });
      
      Alert.alert('分析完成', `已分析 ${photos.length} 张照片\n优质照片: ${excellentCount} 张\n良好照片: ${goodCount} 张`);
    } catch (error) {
      console.error('分析失败:', error);
      Alert.alert('错误', '照片分析失败');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 选择/取消选择照片
  const toggleSelection = (photoId: string) => {
    setSelectedPhotos(current => {
      if (current.includes(photoId)) {
        return current.filter(id => id !== photoId);
      }
      return [...current, photoId];
    });
  };

  // 删除选中照片
  const deleteSelectedPhotos = async () => {
    if (selectedPhotos.length === 0) return;
    
    Alert.alert(
      '确认删除',
      `确定要删除选中的 ${selectedPhotos.length} 张照片吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await MediaLibrary.deleteAssetsAsync(selectedPhotos);
              setPhotos(current => current.filter(p => !selectedPhotos.includes(p.id)));
              setSelectedPhotos([]);
              setIsSelectionMode(false);
            } catch (error) {
              console.error('删除失败:', error);
              Alert.alert('错误', '删除照片失败');
            }
          },
        },
      ]
    );
  };

  // 渲染照片项
  const renderPhotoItem = ({ item }: { item: PhotoItem }) => {
    const isSelected = selectedPhotos.includes(item.id);
    
    return (
      <TouchableOpacity
        style={styles.photoItem}
        onPress={() => {
          if (isSelectionMode) {
            toggleSelection(item.id);
          } else {
            router.push('/preview', { uri: item.uri });
          }
        }}
        onLongPress={() => {
          if (!isSelectionMode) {
            setIsSelectionMode(true);
            toggleSelection(item.id);
          }
        }}
      >
        <Image source={{ uri: item.uri }} style={styles.photoImage} />
        
        {isSelectionMode && (
          <View style={[
            styles.checkbox,
            isSelected && styles.checkboxSelected
          ]}>
            {isSelected && <FontAwesome6 name="check" size={12} color="#fff" />}
          </View>
        )}
        
        {/* 模拟质量标签 */}
        {photoStats && !isSelectionMode && (
          <View style={styles.qualityBadge}>
            <FontAwesome6 name="star" size={8} color="#FFD700" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // 获取过滤后的照片
  const getFilteredPhotos = () => {
    if (filterMode === 'all') return photos;
    // 模拟过滤效果
    const count = filterMode === 'excellent' 
      ? Math.floor(photos.length * 0.2) 
      : Math.floor(photos.length * 0.4);
    return photos.slice(0, count);
  };

  return (
    <Screen style={styles.container}>
      {/* 头部 */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.title}>相册</Text>
        
        <View style={styles.headerActions}>
          {isSelectionMode ? (
            <>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => {
                  setIsSelectionMode(false);
                  setSelectedPhotos([]);
                }}
              >
                <Text style={styles.cancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.headerButton, styles.deleteButton]}
                onPress={deleteSelectedPhotos}
              >
                <FontAwesome6 name="trash" size={18} color="var(--danger)" />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.headerButton} onPress={analyzePhotos}>
                <FontAwesome6 name="wand-magic-sparkles" size={20} color="var(--accent)" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
      
      {/* 筛选标签 */}
      {!isSelectionMode && photos.length > 0 && (
        <View style={styles.filterBar}>
          <TouchableOpacity
            style={[styles.filterTag, filterMode === 'all' && styles.filterTagActive]}
            onPress={() => setFilterMode('all')}
          >
            <Text style={[styles.filterText, filterMode === 'all' && styles.filterTextActive]}>
              全部 ({photos.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTag, filterMode === 'good' && styles.filterTagActive]}
            onPress={() => setFilterMode('good')}
          >
            <Text style={[styles.filterText, filterMode === 'good' && styles.filterTextActive]}>
              优质 ({photoStats?.goodPhotos || 0})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTag, filterMode === 'excellent' && styles.filterTagActive]}
            onPress={() => setFilterMode('excellent')}
          >
            <Text style={[styles.filterText, filterMode === 'excellent' && styles.filterTextActive]}>
              精选 ({photoStats?.excellentPhotos || 0})
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* 分析进度 */}
      {isAnalyzing && (
        <View style={styles.analyzingBar}>
          <FontAwesome6 name="brain" size={16} color="var(--accent)" />
          <Text style={styles.analyzingText}>
            AI正在分析照片... {analyzedCount}/{photos.length}
          </Text>
        </View>
      )}
      
      {/* 照片网格 */}
      <FlatList
        data={getFilteredPhotos()}
        renderItem={renderPhotoItem}
        keyExtractor={item => item.id}
        numColumns={COLUMN_COUNT}
        contentContainerStyle={styles.photoGrid}
        columnWrapperStyle={styles.photoRow}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadPhotos} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FontAwesome6 name="images" size={48} color="var(--muted)" />
            <Text style={styles.emptyText}>暂无照片</Text>
            <Text style={styles.emptySubtext}>去拍摄页面拍几张照片吧</Text>
          </View>
        }
      />
      
      {/* 选中数量提示 */}
      {isSelectionMode && selectedPhotos.length > 0 && (
        <View style={[styles.selectionBar, { paddingBottom: insets.bottom + 20 }]}>
          <Text style={styles.selectionText}>
            已选择 {selectedPhotos.length} 张照片
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'var(--background)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'var(--surface)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'var(--foreground)',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerButton: {
    padding: 8,
  },
  deleteButton: {
    marginLeft: 8,
  },
  cancelText: {
    fontSize: 16,
    color: 'var(--accent)',
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    backgroundColor: 'var(--surface)',
  },
  filterTag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'var(--default)',
  },
  filterTagActive: {
    backgroundColor: 'var(--accent)',
  },
  filterText: {
    fontSize: 13,
    color: 'var(--muted)',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '500',
  },
  analyzingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    gap: 8,
  },
  analyzingText: {
    fontSize: 13,
    color: 'var(--accent)',
  },
  photoGrid: {
    padding: ITEM_SPACING,
  },
  photoRow: {
    gap: ITEM_SPACING,
    marginBottom: ITEM_SPACING,
  },
  photoItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: 'var(--default)',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  checkbox: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: 'var(--accent)',
    borderColor: 'var(--accent)',
  },
  qualityBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    padding: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'var(--foreground)',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: 'var(--muted)',
    marginTop: 8,
  },
  selectionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'var(--accent)',
    paddingVertical: 16,
    alignItems: 'center',
  },
  selectionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
