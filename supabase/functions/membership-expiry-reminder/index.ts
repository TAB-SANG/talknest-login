import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const eightDaysLater = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);
    const fourDaysLater = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);

    // 查找7天内到期的会员（7-8天之间，避免重复发送）
    const { data: sevenDayUsers, error: sevenDayError } = await supabaseAdmin
      .from('profiles')
      .select('id, display_name, vip_expiry, membership_tier')
      .eq('is_vip', true)
      .gte('vip_expiry', sevenDaysLater.toISOString())
      .lt('vip_expiry', eightDaysLater.toISOString());

    if (sevenDayError) throw sevenDayError;

    // 查找3天内到期的会员（3-4天之间，避免重复发送）
    const { data: threeDayUsers, error: threeDayError } = await supabaseAdmin
      .from('profiles')
      .select('id, display_name, vip_expiry, membership_tier')
      .eq('is_vip', true)
      .gte('vip_expiry', threeDaysLater.toISOString())
      .lt('vip_expiry', fourDaysLater.toISOString());

    if (threeDayError) throw threeDayError;

    const notifications = [];

    // 为7天到期的用户创建通知
    if (sevenDayUsers && sevenDayUsers.length > 0) {
      for (const user of sevenDayUsers) {
        const expiryDate = new Date(user.vip_expiry).toLocaleDateString('zh-CN');
        notifications.push({
          user_id: user.id,
          title: '会员即将到期提醒',
          content: `尊敬的${user.display_name || '用户'}，您的会员将在7天后（${expiryDate}）到期，请及时续费以继续享受会员权益。`,
          type: 'warning',
        });
      }
    }

    // 为3天到期的用户创建通知
    if (threeDayUsers && threeDayUsers.length > 0) {
      for (const user of threeDayUsers) {
        const expiryDate = new Date(user.vip_expiry).toLocaleDateString('zh-CN');
        notifications.push({
          user_id: user.id,
          title: '会员即将到期紧急提醒',
          content: `尊敬的${user.display_name || '用户'}，您的会员将在3天后（${expiryDate}）到期，为避免影响使用，请尽快续费。`,
          type: 'error',
        });
      }
    }

    // 批量插入通知
    if (notifications.length > 0) {
      const { error: insertError } = await supabaseAdmin
        .from('notifications')
        .insert(notifications);

      if (insertError) throw insertError;
    }

    console.log(`Successfully created ${notifications.length} expiry reminders`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Created ${notifications.length} expiry reminders`,
        sevenDayCount: sevenDayUsers?.length || 0,
        threeDayCount: threeDayUsers?.length || 0,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in membership-expiry-reminder:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});