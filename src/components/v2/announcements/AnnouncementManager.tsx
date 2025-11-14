import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Edit, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface Announcement {
  id: string;
  title: string;
  content: string;
  published_date: string;
  created_at: string;
  updated_at: string;
}

export const AnnouncementManager: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [publishedDate, setPublishedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements' as any)
        .select('*')
        .order('published_date', { ascending: false });

      if (error) throw error;
      setAnnouncements((data as any) || []);
    } catch (error: any) {
      console.error('加载公告失败:', error);
      toast.error('加载公告失败');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error('请填写标题和内容');
      return;
    }

    try {
      if (editingId) {
        // 更新现有公告
        const { error } = await supabase
          .from('announcements' as any)
          .update({
            title: title.trim(),
            content: content.trim(),
            published_date: publishedDate,
          })
          .eq('id', editingId);

        if (error) throw error;
        toast.success('公告更新成功');
      } else {
        // 创建新公告
        const { error } = await supabase
          .from('announcements' as any)
          .insert({
            title: title.trim(),
            content: content.trim(),
            published_date: publishedDate,
          });

        if (error) throw error;
        toast.success('公告创建成功');
      }

      // 重置表单
      setTitle('');
      setContent('');
      setPublishedDate(new Date().toISOString().split('T')[0]);
      setIsEditing(false);
      setEditingId(null);
      loadAnnouncements();
    } catch (error: any) {
      console.error('保存公告失败:', error);
      toast.error('保存公告失败');
    }
  };

  const handleEdit = (announcement: Announcement) => {
    setTitle(announcement.title);
    setContent(announcement.content);
    setPublishedDate(announcement.published_date);
    setEditingId(announcement.id);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条公告吗？')) return;

    try {
      const { error } = await supabase
        .from('announcements' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('公告删除成功');
      loadAnnouncements();
    } catch (error: any) {
      console.error('删除公告失败:', error);
      toast.error('删除公告失败');
    }
  };

  const handleCancel = () => {
    setTitle('');
    setContent('');
    setPublishedDate(new Date().toISOString().split('T')[0]);
    setIsEditing(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* 创建/编辑表单 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            {editingId ? '编辑公告' : '创建新公告'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">标题</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="输入公告标题"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">发布日期</label>
              <Input
                type="date"
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">内容</label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="输入公告内容（支持换行）"
                rows={6}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit">
                {editingId ? '更新公告' : '创建公告'}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={handleCancel}>
                  取消编辑
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 公告列表 */}
      <div className="space-y-4">
        <h2 className="text-title-2 text-foreground">已发布公告</h2>
        {announcements.map((announcement) => (
          <Card key={announcement.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  {announcement.published_date}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(announcement)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(announcement.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    删除
                  </Button>
                </div>
              </div>
              <CardTitle>{announcement.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm whitespace-pre-line">{announcement.content}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
