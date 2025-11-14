import { useReducer, useCallback } from 'react';

/**
 * 章节编辑状态类型
 */
export interface ChapterEditingState {
  editingChapterId: string | null;
  editingTitle: string;
  editingContent: string;
  originalTitle: string;
  originalContent: string;
  selectedChapterId: string | null;
  history: string[];
  historyIndex: number;
  isHistoryInitialized: boolean; // 新增：标记历史记录是否已初始化
}

/**
 * 状态更新动作类型
 */
type ChapterEditingAction =
  | { type: 'START_EDIT'; payload: { chapterId: string; title: string; content: string } }
  | { type: 'UPDATE_CONTENT'; payload: string }
  | { type: 'UPDATE_TITLE'; payload: string }
  | { type: 'SAVE_SUCCESS'; payload: { title: string; content: string } }
  | { type: 'CANCEL_EDIT' }
  | { type: 'INIT_HISTORY'; payload: string }
  | { type: 'ADD_TO_HISTORY'; payload: string }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'SET_HISTORY'; payload: { history: string[]; index: number } };

/**
 * 初始状态
 */
const initialState: ChapterEditingState = {
  editingChapterId: null,
  editingTitle: '',
  editingContent: '',
  originalTitle: '',
  originalContent: '',
  selectedChapterId: null,
  history: [],
  historyIndex: -1,
  isHistoryInitialized: false,
};

/**
 * 状态 reducer
 */
function chapterEditingReducer(
  state: ChapterEditingState,
  action: ChapterEditingAction
): ChapterEditingState {
  switch (action.type) {
    case 'START_EDIT':
      // 批量更新所有编辑相关状态，不初始化历史记录
      return {
        ...state,
        editingChapterId: action.payload.chapterId,
        editingTitle: action.payload.title,
        editingContent: action.payload.content,
        originalTitle: action.payload.title,
        originalContent: action.payload.content,
        selectedChapterId: action.payload.chapterId,
        history: [], // 清空历史记录，延迟初始化
        historyIndex: -1,
        isHistoryInitialized: false,
      };

    case 'INIT_HISTORY':
      // 首次编辑时初始化历史记录
      if (state.isHistoryInitialized) {
        return state;
      }
      return {
        ...state,
        history: [action.payload],
        historyIndex: 0,
        isHistoryInitialized: true,
      };

    case 'UPDATE_CONTENT':
      return {
        ...state,
        editingContent: action.payload,
      };

    case 'UPDATE_TITLE':
      return {
        ...state,
        editingTitle: action.payload,
      };

    case 'ADD_TO_HISTORY':
      // 添加到历史记录
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(action.payload);
      return {
        ...state,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };

    case 'UNDO':
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          ...state,
          editingContent: state.history[newIndex],
          historyIndex: newIndex,
        };
      }
      return state;

    case 'REDO':
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        return {
          ...state,
          editingContent: state.history[newIndex],
          historyIndex: newIndex,
        };
      }
      return state;

    case 'SAVE_SUCCESS':
      return {
        ...state,
        originalTitle: action.payload.title,
        originalContent: action.payload.content,
      };

    case 'CANCEL_EDIT':
      return {
        ...state,
        editingChapterId: null,
        editingTitle: '',
        editingContent: '',
        originalTitle: '',
        originalContent: '',
        history: [],
        historyIndex: -1,
        isHistoryInitialized: false,
      };

    case 'SET_HISTORY':
      return {
        ...state,
        history: action.payload.history,
        historyIndex: action.payload.index,
      };

    default:
      return state;
  }
}

/**
 * 自定义 Hook：管理章节编辑状态
 */
export function useChapterEditingState() {
  const [state, dispatch] = useReducer(chapterEditingReducer, initialState);

  /**
   * 开始编辑章节（批量状态更新）
   */
  const startEdit = useCallback((chapterId: string, title: string, content: string) => {
    dispatch({ type: 'START_EDIT', payload: { chapterId, title, content } });
  }, []);

  /**
   * 初始化历史记录（延迟初始化）
   */
  const initHistory = useCallback((content: string) => {
    dispatch({ type: 'INIT_HISTORY', payload: content });
  }, []);

  /**
   * 更新内容
   */
  const updateContent = useCallback((content: string) => {
    dispatch({ type: 'UPDATE_CONTENT', payload: content });
  }, []);

  /**
   * 更新标题
   */
  const updateTitle = useCallback((title: string) => {
    dispatch({ type: 'UPDATE_TITLE', payload: title });
  }, []);

  /**
   * 添加到历史记录
   */
  const addToHistory = useCallback((content: string) => {
    dispatch({ type: 'ADD_TO_HISTORY', payload: content });
  }, []);

  /**
   * 撤销
   */
  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  /**
   * 重做
   */
  const redo = useCallback(() => {
    dispatch({ type: 'REDO' });
  }, []);

  /**
   * 保存成功
   */
  const saveSuccess = useCallback((title: string, content: string) => {
    dispatch({ type: 'SAVE_SUCCESS', payload: { title, content } });
  }, []);

  /**
   * 取消编辑
   */
  const cancelEdit = useCallback(() => {
    dispatch({ type: 'CANCEL_EDIT' });
  }, []);

  /**
   * 设置历史记录
   */
  const setHistory = useCallback((history: string[], index: number) => {
    dispatch({ type: 'SET_HISTORY', payload: { history, index } });
  }, []);

  return {
    state,
    startEdit,
    initHistory,
    updateContent,
    updateTitle,
    addToHistory,
    undo,
    redo,
    saveSuccess,
    cancelEdit,
    setHistory,
  };
}
