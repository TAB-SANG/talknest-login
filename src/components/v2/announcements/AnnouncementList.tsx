import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MessageSquare } from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  content: string;
  published_date: string;
}

export const AnnouncementList: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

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
    }
  };

  return (
    <div className="space-y-4">
      {announcements.length > 0 ? (
        announcements.map((announcement) => (
          <Card key={announcement.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  {announcement.published_date}
                </div>
                <Button size="sm" variant="outline">
                  {announcement.title}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm whitespace-pre-line">{announcement.content}</p>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="p-8">
            <div className="text-center text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>暂无公告</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
