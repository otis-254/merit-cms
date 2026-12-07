# Email workflow setup

## 1. Apply the schema

```bash
supabase db push
```

The migration creates `email_threads`, `email_messages`, `email_attachments`, and `email_outbox`. A new submitted quote inserts a queued acknowledgement into `email_outbox`.

## 2. Configure delivery

The admin UI calls the `send-email` Supabase Edge Function. Deploy a provider-backed function and keep the provider key server-side:

```bash
supabase secrets set RESEND_API_KEY=your_provider_key
supabase secrets set EMAIL_FROM="Merit Graphics <hello@meritgraphics.co.ke>"
supabase functions deploy send-email --project-ref keentkazkiiegymngawh
```

The function must authenticate the caller, verify active admin access, insert/update `email_messages`, read private attachment objects using the service role, send through the provider, then mark the message and outbox row `sent` or `failed`.

## 3. Automatic quote acknowledgement worker

Run the same server-side sender against pending rows in `email_outbox` after a quote is submitted. Use a scheduled invocation or provider webhook worker. Do not send from the browser and do not expose `RESEND_API_KEY` or a service-role key in Vite environment variables.

## 4. Storage policy

The `email-attachments` bucket is private. The admin client uploads only PDF/JPEG/PNG/WebP files up to 10 MB; the server should re-check MIME type and size before delivery.
