// Supabase Edge Function: send-push
// Body: { meetup_id: string } -> pushes the meetup to every follower of its creator.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

Deno.serve(async (req: Request) => {
  try {
    const { meetup_id } = await req.json();
    if (!meetup_id) return new Response('meetup_id required', { status: 400 });

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: meetup } = await admin
      .from('meetups')
      .select('*,creator:profiles!meetups_creator_id_fkey(*)')
      .eq('id', meetup_id)
      .single();
    if (!meetup) return new Response('meetup not found', { status: 404 });

    const { data: follows } = await admin
      .from('follows')
      .select('follower_id')
      .eq('followee_id', meetup.creator_id);
    const followerIds = (follows || []).map((f: any) => f.follower_id);
    if (followerIds.length === 0) return Response.json({ sent: 0, reason: 'no followers' });

    const { data: subs } = await admin
      .from('push_subscriptions')
      .select('*')
      .in('profile_id', followerIds);
    if (!subs || subs.length === 0) return Response.json({ sent: 0, reason: 'no subscriptions' });

    webpush.setVapidDetails(
      Deno.env.get('VAPID_SUBJECT')!,
      Deno.env.get('VAPID_PUBLIC_KEY')!,
      Deno.env.get('VAPID_PRIVATE_KEY')!
    );

    const when = meetup.planned_on
      ? new Date(meetup.planned_on + 'T12:00:00').toLocaleDateString('en-US', {
          weekday: 'short', month: 'short', day: 'numeric',
        })
      : 'night TBD';
    const payload = JSON.stringify({
      title: `${meetup.creator?.display_name || 'A friend'} planned a meetup`,
      body: [meetup.title, meetup.spot_name, when].filter(Boolean).join(' · '),
      url: '/taste-app/meetups',
    });

    const results: any[] = [];
    for (const sub of subs) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload
        );
        results.push({ profile_id: sub.profile_id, status: 201 });
      } catch (e: any) {
        results.push({ profile_id: sub.profile_id, status: e?.statusCode || 500 });
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await admin.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
        }
      }
    }
    return Response.json({ sent: results.filter((r) => r.status === 201).length, results });
  } catch (e) {
    return new Response(String(e), { status: 500 });
  }
});
