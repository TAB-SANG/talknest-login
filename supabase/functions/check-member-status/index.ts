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

    // 查找已过期但仍标记为VIP的用户
    const { data: expiredUsers, error: expiredError } = await supabaseAdmin
      .from('profiles')
      .select('id, display_name, vip_expiry, words_quota')
      .eq('is_vip', true)
      .lt('vip_expiry', now.toISOString());

    if (expiredError) throw expiredError;

    let disabledCount = 0;
    const notifications = [];

    // 停用过期会员，但保留token
    if (expiredUsers && expiredUsers.length > 0) {
      for (const user of expiredUsers) {
        // 更新用户状态为非VIP，但保留words_quota
        const { error: updateError } = await supabaseAdmin
          .from('profiles')
          .update({ 
            is_vip: false,
            membership_tier: null,
          })
          .eq('id', user.id);

        if (updateError) {
          console.error(`Error disabling user ${user.id}:`, updateError);
          continue;
        }

        disabledCount++;

        // 创建通知
        notifications.push({
          user_id: user.id,
          title: '会员已到期',
          content: `尊敬的${user.display_name || '用户'}，您的会员已到期。您剩余的${user.words_quota || 0}字额度将保留，但需要续费会员后才能继续使用AI功能。`,
          type: 'warning',
        });
      }

      // 批量插入通知
      if (notifications.length > 0) {
        const { error: notifyError } = await supabaseAdmin
          .from('notifications')
          .insert(notifications);

        if (notifyError) {
          console.error('Error creating notifications:', notifyError);
        }
      }
    }

    console.log(`Disabled ${disabledCount} expired members`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Disabled ${disabledCount} expired members`,
        disabledCount,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in check-member-status:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});