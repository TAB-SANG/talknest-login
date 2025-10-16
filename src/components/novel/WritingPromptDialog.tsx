
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent } from '@/components/ui/sheet';

// 男频选项
const maleOptions = {
  mainCategory: [
    '玄幻', '仙侠', '都市', '历史', '科幻', '奇幻', '武侠', '军事', '游戏', '现实', 
    '悬疑', '灵异', '轻小说', '二次元', '诸天无限', '同人', '洪荒', '体育', '短篇', '脑洞',
    '穿越', '重生', '系统', '末世', '冒险'
  ],
  theme: [
    '热血', '争霸', '逆袭', '成长', '权谋', '冒险', '复仇', '创业', '战争', '探险', 
    '末世', '灵异', '穿越', '重生', '系统', '无敌', '种田', '搞笑', '经营', '修炼', 
    '家族', '师徒', '生存', '兄弟情', '热血青春', '装逼', '打脸', '后宫', '商战', '夺宝'
  ],
  character: [
    '废柴', '天才', '大佬', '反派', '赘婿', '战神', '神医', '学霸', '剑客', '枪手', 
    '术士', '道士', '侠客', '皇帝', '将军', '学生', '杀手', '宗师', '领主', '冒险者', 
    '研究员', '侦探', '商人', '阵法师', '炼丹师', '驭兽师', '符师', '傀儡师', '占卜师', '阵法师'
  ],
  plot: [
    '打脸', '扮猪吃虎', '升级打怪', '后宫', '种田', '探案', '商战', '基建', '夺宝', '宗门争斗', 
    '跨界冒险', '无限循环', '家族复兴', '国战', '星际征战', '复仇之路', '装逼', '收徒', '炼器', '驭兽', 
    '奇遇', '逆天改命', '团队作战', '阴谋揭秘', '热血对决', '师徒情深', '兄弟义气', '爱恨情仇', '权谋斗争', '异界探险'
  ]
};

// 女频选项
const femaleOptions = {
  mainCategory: [
    '古代言情', '现代言情', '玄幻言情', '仙侠奇缘', '浪漫青春', '游戏竞技', '科幻空间', '悬疑推理', '现实生活', '快穿', 
    '纯爱', '同人', '轻小说', '短篇', '幻想言情', '宫廷侯爵', '豪门世家', '穿越重生', '灵异鬼怪', '女尊', 
    '种田文', '娱乐圈', '末世', '修真', '魔法'
  ],
  theme: [
    '大女主', '甜宠', '虐恋', '穿越', '重生', '女配逆袭', '团宠', '宫斗', '宅斗', '种田', 
    '娱乐圈', '末世', '仙侠', '妖怪', '灵异', '学霸', '职场', '美食', '养成', '复仇', 
    '权谋', '豪门', '青春', '快穿任务', '跨界恋爱', '逆袭', '成长', '冒险', '生存', '治愈'
  ],
  character: [
    '穿越女', '重生女', '女配', '白莲花', '绿茶', '腹黑女', '霸总', '忠犬', '病娇', '傲娇', 
    '高冷男', '宫斗女', '宅斗女', '种田女', '娱乐圈女王', '末世女', '仙女', '妖女', '鬼女', '学霸女', 
    '职场女', '才女', '医女', '厨娘', '风水师', '锦鲤女', '万人迷', '傻白甜', '冷艳美人', '搞笑女'
  ],
  plot: [
    '先婚后爱', '破镜重圆', '双向暗恋', '替身', '契约婚姻', '追妻火葬场', '真假千金', '女配逆袭', '穿书', '宫廷权谋', 
    '家族恩怨', '职场奋斗', '美食治愈', '养成', '跨界恋爱', '带球跑', '复仇虐渣', '庶女翻身', '替嫁', '隐婚', 
    '青梅竹马', '一见钟情', '相爱相杀', '强取豪夺', '种田致富', '宫斗胜利', '宅斗胜利', '逆袭成功', '爱情圆满', '事业有成'
  ]
};

// 类别名称映射
const categoryMap = {
  mainCategory: '主分类',
  theme: '主题',
  character: '角色',
  plot: '情节'
};

interface CategorySelectionProps {
  options: string[];
  selectedItems: string[];
  onSelect: (item: string) => void;
}

// 类别选择组件
const CategorySelection: React.FC<CategorySelectionProps> = ({ options, selectedItems, onSelect }) => {
  return (
    <ScrollArea className="h-[140px] rounded-md border p-2">
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1">
        {options.map((option) => (
          <div 
            key={option}
            className={cn(
              "flex items-center justify-between px-2 py-1 rounded-md text-xs font-medium cursor-pointer border transition-colors",
              selectedItems.includes(option)
                ? "bg-purple-100 border-purple-300 text-purple-800"
                : "bg-white hover:bg-gray-50 border-gray-200"
            )}
            onClick={() => onSelect(option)}
          >
            <span className="truncate">{option}</span>
            {selectedItems.includes(option) && (
              <Check className="h-3 w-3 text-purple-600 shrink-0" />
            )}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};

interface WritingPromptDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  promptText: string;
  onPromptChange: (text: string) => void;
  onSubmit: (promptText: string, selectedTags: {
    genre: string;
    mainCategory: string[];
    theme: string[];
    character: string[];
    plot: string[];
  }) => void;
  initialTags?: {
    genre: string;
    mainCategory: string[];
    theme: string[];
    character: string[];
    plot: string[];
  };
  variant?: 'dialog' | 'sheet';
}

const WritingPromptDialog: React.FC<WritingPromptDialogProps> = ({
  isOpen,
  onOpenChange,
  promptText,
  onPromptChange,
  onSubmit,
  initialTags,
  variant = 'dialog'
}) => {
  const [genre, setGenre] = useState<'male' | 'female'>('male');
  const [selectedMainCategory, setSelectedMainCategory] = useState<string[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<string[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<string[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<string[]>([]);
  
  // 使用initialTags初始化状态
  useEffect(() => {
    if (initialTags) {
      setGenre(initialTags.genre === '男频' ? 'male' : 'female');
      setSelectedMainCategory(initialTags.mainCategory || []);
      setSelectedTheme(initialTags.theme || []);
      setSelectedCharacter(initialTags.character || []);
      setSelectedPlot(initialTags.plot || []);
    }
  }, [initialTags]);
  
  const currentOptions = genre === 'male' ? maleOptions : femaleOptions;
  
  const handleToggleItem = (
    category: 'mainCategory' | 'theme' | 'character' | 'plot',
    item: string
  ) => {
    switch (category) {
      case 'mainCategory':
        setSelectedMainCategory(prev =>
          prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
        break;
      case 'theme':
        setSelectedTheme(prev =>
          prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
        break;
      case 'character':
        setSelectedCharacter(prev =>
          prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
        break;
      case 'plot':
        setSelectedPlot(prev =>
          prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
        break;
    }
  };
  
  const handleSubmit = () => {
    onSubmit(promptText, {
      genre: genre === 'male' ? '男频' : '女频',
      mainCategory: selectedMainCategory,
      theme: selectedTheme,
      character: selectedCharacter,
      plot: selectedPlot
    });
  };
  
  const handleClear = (category: 'mainCategory' | 'theme' | 'character' | 'plot') => {
    switch (category) {
      case 'mainCategory':
        setSelectedMainCategory([]);
        break;
      case 'theme':
        setSelectedTheme([]);
        break;
      case 'character':
        setSelectedCharacter([]);
        break;
      case 'plot':
        setSelectedPlot([]);
        break;
    }
  };

  const renderContent = () => (
    <>
      <DialogHeader className="space-y-2">
        <DialogTitle className="text-xl text-center">写作提示词设置</DialogTitle>
        <DialogDescription className="text-center text-xs">
          选择合适的标签来指导AI生成小说内容
        </DialogDescription>
      </DialogHeader>
      
      <div className="flex flex-col space-y-4 py-3 overflow-y-auto max-h-[calc(90vh-200px)]">
        <Tabs defaultValue={genre} onValueChange={(value) => setGenre(value as 'male' | 'female')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-2">
            <TabsTrigger value="male">男频</TabsTrigger>
            <TabsTrigger value="female">女频</TabsTrigger>
          </TabsList>
          
          <TabsContent value="male" className="space-y-3">
            {Object.entries(maleOptions).map(([category, options]) => (
              <div key={category} className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-medium">{categoryMap[category as keyof typeof categoryMap]} ({
                    category === 'mainCategory' ? selectedMainCategory.length :
                    category === 'theme' ? selectedTheme.length :
                    category === 'character' ? selectedCharacter.length :
                    selectedPlot.length
                  })</h3>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleClear(category as 'mainCategory' | 'theme' | 'character' | 'plot')}
                    className="h-7 px-2 text-xs"
                  >
                    清空选择
                  </Button>
                </div>
                <CategorySelection 
                  options={options}
                  selectedItems={
                    category === 'mainCategory' ? selectedMainCategory :
                    category === 'theme' ? selectedTheme :
                    category === 'character' ? selectedCharacter :
                    selectedPlot
                  }
                  onSelect={(item) => handleToggleItem(
                    category as 'mainCategory' | 'theme' | 'character' | 'plot',
                    item
                  )}
                />
              </div>
            ))}
          </TabsContent>
          
          <TabsContent value="female" className="space-y-3">
            {Object.entries(femaleOptions).map(([category, options]) => (
              <div key={category} className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-medium">{categoryMap[category as keyof typeof categoryMap]} ({
                    category === 'mainCategory' ? selectedMainCategory.length :
                    category === 'theme' ? selectedTheme.length :
                    category === 'character' ? selectedCharacter.length :
                    selectedPlot.length
                  })</h3>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleClear(category as 'mainCategory' | 'theme' | 'character' | 'plot')}
                    className="h-7 px-2 text-xs"
                  >
                    清空选择
                  </Button>
                </div>
                <CategorySelection 
                  options={options}
                  selectedItems={
                    category === 'mainCategory' ? selectedMainCategory :
                    category === 'theme' ? selectedTheme :
                    category === 'character' ? selectedCharacter :
                    selectedPlot
                  }
                  onSelect={(item) => handleToggleItem(
                    category as 'mainCategory' | 'theme' | 'character' | 'plot',
                    item
                  )}
                />
              </div>
            ))}
          </TabsContent>
        </Tabs>
        
        <div className="space-y-1">
          <label className="text-xs font-medium">自定义提示词</label>
          <Textarea
            placeholder="请输入自定义提示词..."
            value={promptText}
            onChange={(e) => onPromptChange(e.target.value)}
            rows={3}
            className="resize-none text-sm"
          />
        </div>
      </div>
      
      <DialogFooter className="flex justify-end space-x-2 pt-2">
        <Button variant="outline" onClick={() => onOpenChange(false)} size="sm">
          取消
        </Button>
        <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700" size="sm">
          确定
        </Button>
      </DialogFooter>
    </>
  );

  return variant === 'dialog' ? (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-hidden">
        {renderContent()}
      </DialogContent>
    </Dialog>
  ) : (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
        <div className="max-w-md mx-auto">
          {renderContent()}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default WritingPromptDialog;
