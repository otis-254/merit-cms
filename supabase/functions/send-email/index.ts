import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type AttachmentInput = { path: string; name: string; type: string };

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("EMAIL_FROM") ?? "Merit Graphics <hello@meritgraphics.co.ke>";
  const adminClient = createClient(supabaseUrl, serviceRole);
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return json({ error: "Authentication required" }, 401);
  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "Authentication required" }, 401);
  const { data: admin } = await adminClient.from("admin_profiles").select("user_id").eq("user_id", user.id).eq("is_active", true).maybeSingle();
  if (!admin) return json({ error: "Admin access required" }, 403);

  const payload = await request.json().catch(() => null);
  const to = typeof payload?.to === "string" ? payload.to.trim() : "";
  const subject = typeof payload?.subject === "string" ? payload.subject.trim() : "";
  const body = typeof payload?.body === "string" ? payload.body.trim() : "";
  const attachments = Array.isArray(payload?.attachments) ? payload.attachments as AttachmentInput[] : [];
  if (!/^\S+@\S+\.\S+$/.test(to) || !subject || !body) return json({ error: "Recipient, subject, and message are required" }, 400);
  if (!resendKey) return json({ error: "Email provider is not configured" }, 503);

  const { data: thread, error: threadError } = await adminClient.from("email_threads").insert({ customer_email: to, subject, status: "queued", source: "admin" }).select("id").single();
  if (threadError) return json({ error: "Could not create email thread" }, 500);
  const { data: message, error: messageError } = await adminClient.from("email_messages").insert({ thread_id: thread.id, direction: "outbound", sender_email: from, recipient_email: to, subject, body, status: "queued", sent_by: user.id }).select("id").single();
  if (messageError) return json({ error: "Could not create email message" }, 500);

  const providerAttachments: { filename: string; content: string }[] = [];
  for (const attachment of attachments.slice(0, 5)) {
    const { data: file, error: downloadError } = await adminClient.storage.from("email-attachments").download(attachment.path);
    if (downloadError || !file) return json({ error: "Could not read email attachment" }, 500);
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    providerAttachments.push({ filename: attachment.name, content: btoa(binary) });
    await adminClient.from("email_attachments").insert({ message_id: message.id, storage_path: attachment.path, file_name: attachment.name, mime_type: attachment.type, byte_size: bytes.byteLength });
  }

  const providerResponse = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], subject, text: body, attachments: providerAttachments }) });
  const providerData = await providerResponse.json().catch(() => ({}));
  if (!providerResponse.ok) {
    await adminClient.from("email_messages").update({ status: "failed", error_message: providerData?.message ?? "Provider error" }).eq("id", message.id);
    return json({ error: "Email provider rejected the message" }, 502);
  }
  await adminClient.from("email_messages").update({ status: "sent", provider_id: providerData?.id ?? null }).eq("id", message.id);
  await adminClient.from("email_threads").update({ status: "open", updated_at: new Date().toISOString() }).eq("id", thread.id);
  return json({ ok: true, messageId: message.id, providerId: providerData?.id ?? null });
});

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
