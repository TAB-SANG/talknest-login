
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { OutlineFile, OutlineCollection, GeneratedOutline } from '@/types/outlineFile';
import OutlineService from '@/services/OutlineService';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

interface OutlineContextType {
  outlineFiles: OutlineFile[];
  outlineCollections: OutlineCollection[];
  selectedFileId: string | null;
  selectedCollectionId: string | null;
  createOutlineFile: (name: string, content: string) => Promise<OutlineFile>;
  updateOutlineFile: (id: string, updates: Partial<OutlineFile>) => Promise<OutlineFile>;
  deleteOutlineFile: (id: string) => Promise<boolean>;
  createOutlineCollection: (name: string) => Promise<OutlineCollection>;
  updateOutlineCollection: (id: string, updates: Partial<OutlineCollection>) => Promise<OutlineCollection>;
  deleteOutlineCollection: (id: string) => Promise<boolean>;
  addOutlineToCollection: (collectionId: string, outline: GeneratedOutline) => Promise<OutlineCollection>;
  removeOutlineFromCollection: (collectionId: string, outlineId: string) => Promise<OutlineCollection>;
  selectFile: (id: string | null) => void;
  selectCollection: (id: string | null) => void;
  selectedFile: OutlineFile | null;
  selectedCollection: OutlineCollection | null;
  isLoading: boolean;
}

const OutlineContext = createContext<OutlineContextType | undefined>(undefined);

export function OutlineProvider({ children }: { children: ReactNode }) {
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [outlineCollections, setOutlineCollections] = useState<OutlineCollection[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 初始加载大纲文件和集合
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const files = OutlineService.getOutlineFiles();
        const collections = OutlineService.getOutlineCollections();
        setOutlineFiles(files);
        setOutlineCollections(collections);
      } catch (error) {
        console.error('加载大纲数据失败:', error);
        toast.error('加载大纲数据失败');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // 创建新的大纲文件
  const createOutlineFile = async (name: string, content: string): Promise<OutlineFile> => {
    try {
      const newFile: OutlineFile = {
        id: uuidv4(),
        name,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: 'current-user' // 实际应用中应该使用真实用户ID
      };
      
      const savedFile = OutlineService.saveOutlineFile(newFile);
      setOutlineFiles(prev => [...prev, savedFile]);
      toast.success('大纲文件已创建');
      return savedFile;
    } catch (error) {
      console.error('创建大纲文件失败:', error);
      toast.error('创建大纲文件失败');
      throw error;
    }
  };

  // 更新大纲文件
  const updateOutlineFile = async (id: string, updates: Partial<OutlineFile>): Promise<OutlineFile> => {
    try {
      const currentFile = outlineFiles.find(file => file.id === id);
      if (!currentFile) throw new Error('找不到大纲文件');
      
      const updatedFile = {
        ...currentFile,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      const savedFile = OutlineService.saveOutlineFile(updatedFile);
      setOutlineFiles(prev => prev.map(file => file.id === id ? savedFile : file));
      toast.success('大纲文件已更新');
      return savedFile;
    } catch (error) {
      console.error('更新大纲文件失败:', error);
      toast.error('更新大纲文件失败');
      throw error;
    }
  };

  // 删除大纲文件
  const deleteOutlineFile = async (id: string): Promise<boolean> => {
    try {
      const success = OutlineService.deleteOutlineFile(id);
      if (success) {
        setOutlineFiles(prev => prev.filter(file => file.id !== id));
        if (selectedFileId === id) {
          setSelectedFileId(null);
        }
        toast.success('大纲文件已删除');
      }
      return success;
    } catch (error) {
      console.error('删除大纲文件失败:', error);
      toast.error('删除大纲文件失败');
      throw error;
    }
  };

  // 创建新的大纲集合
  const createOutlineCollection = async (name: string): Promise<OutlineCollection> => {
    try {
      const newCollection: OutlineCollection = {
        id: uuidv4(),
        name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: 'current-user', // 实际应用中应该使用真实用户ID
        outlines: []
      };
      
      const savedCollection = OutlineService.saveOutlineCollection(newCollection);
      setOutlineCollections(prev => [...prev, savedCollection]);
      toast.success('大纲集合已创建');
      return savedCollection;
    } catch (error) {
      console.error('创建大纲集合失败:', error);
      toast.error('创建大纲集合失败');
      throw error;
    }
  };

  // 更新大纲集合
  const updateOutlineCollection = async (id: string, updates: Partial<OutlineCollection>): Promise<OutlineCollection> => {
    try {
      const currentCollection = outlineCollections.find(collection => collection.id === id);
      if (!currentCollection) throw new Error('找不到大纲集合');
      
      const updatedCollection = {
        ...currentCollection,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      const savedCollection = OutlineService.saveOutlineCollection(updatedCollection);
      setOutlineCollections(prev => prev.map(collection => collection.id === id ? savedCollection : collection));
      toast.success('大纲集合已更新');
      return savedCollection;
    } catch (error) {
      console.error('更新大纲集合失败:', error);
      toast.error('更新大纲集合失败');
      throw error;
    }
  };

  // 删除大纲集合
  const deleteOutlineCollection = async (id: string): Promise<boolean> => {
    try {
      const success = OutlineService.deleteOutlineCollection(id);
      if (success) {
        setOutlineCollections(prev => prev.filter(collection => collection.id !== id));
        if (selectedCollectionId === id) {
          setSelectedCollectionId(null);
        }
        toast.success('大纲集合已删除');
      }
      return success;
    } catch (error) {
      console.error('删除大纲集合失败:', error);
      toast.error('删除大纲集合失败');
      throw error;
    }
  };

  // 向集合中添加大纲
  const addOutlineToCollection = async (collectionId: string, outline: GeneratedOutline): Promise<OutlineCollection> => {
    try {
      const collection = outlineCollections.find(c => c.id === collectionId);
      if (!collection) throw new Error('找不到大纲集合');
      
      // 检查集合中的大纲数量
      if (collection.outlines.length >= 20) {
        throw new Error('一个集合最多只能包含20个大纲');
      }
      
      // 确保大纲ID唯一
      const newOutline = {
        ...outline,
        id: outline.id || uuidv4()
      };
      
      // 更新集合
      const updatedCollection = {
        ...collection,
        outlines: [...collection.outlines, newOutline],
        updatedAt: new Date().toISOString()
      };
      
      const savedCollection = OutlineService.saveOutlineCollection(updatedCollection);
      setOutlineCollections(prev => prev.map(c => c.id === collectionId ? savedCollection : c));
      toast.success('大纲已添加到集合');
      return savedCollection;
    } catch (error) {
      console.error('添加大纲到集合失败:', error);
      toast.error(error.message || '添加大纲到集合失败');
      throw error;
    }
  };

  // 从集合中移除大纲
  const removeOutlineFromCollection = async (collectionId: string, outlineId: string): Promise<OutlineCollection> => {
    try {
      const collection = outlineCollections.find(c => c.id === collectionId);
      if (!collection) throw new Error('找不到大纲集合');
      
      // 更新集合
      const updatedCollection = {
        ...collection,
        outlines: collection.outlines.filter(o => o.id !== outlineId),
        updatedAt: new Date().toISOString()
      };
      
      const savedCollection = OutlineService.saveOutlineCollection(updatedCollection);
      setOutlineCollections(prev => prev.map(c => c.id === collectionId ? savedCollection : c));
      toast.success('大纲已从集合中移除');
      return savedCollection;
    } catch (error) {
      console.error('从集合中移除大纲失败:', error);
      toast.error('从集合中移除大纲失败');
      throw error;
    }
  };

  // 选择大纲文件
  const selectFile = (id: string | null) => {
    setSelectedFileId(id);
  };

  // 选择大纲集合
  const selectCollection = (id: string | null) => {
    setSelectedCollectionId(id);
  };

  // 获取当前选中的大纲文件
  const selectedFile = selectedFileId ? outlineFiles.find(file => file.id === selectedFileId) || null : null;

  // 获取当前选中的大纲集合
  const selectedCollection = selectedCollectionId ? outlineCollections.find(collection => collection.id === selectedCollectionId) || null : null;

  const value = {
    outlineFiles,
    outlineCollections,
    selectedFileId,
    selectedCollectionId,
    createOutlineFile,
    updateOutlineFile,
    deleteOutlineFile,
    createOutlineCollection,
    updateOutlineCollection,
    deleteOutlineCollection,
    addOutlineToCollection,
    removeOutlineFromCollection,
    selectFile,
    selectCollection,
    selectedFile,
    selectedCollection,
    isLoading
  };

  return <OutlineContext.Provider value={value}>{children}</OutlineContext.Provider>;
}

export function useOutline() {
  const context = useContext(OutlineContext);
  if (context === undefined) {
    throw new Error('useOutline must be used within an OutlineProvider');
  }
  return context;
}
