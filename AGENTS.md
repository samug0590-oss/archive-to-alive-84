<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## RIWI assistant
- The prototype chat UI initializes per mounted DOM root and returns cleanup for listeners and pending requests; the route cancels late initialization on unmount; why: remounts and live updates must not disconnect or duplicate chat controls.
- Matched FAQ answers, greetings, and high-impact handoffs are returned locally; only unmatched questions use the AI model; why: official answers stay immediate and independent of external availability.
- Chat history and theme stay in browser localStorage; why: the source app had no backend.
- Personal data is redacted with RiwiFAQ.ocultarDatosPersonales before matching or storing; why: data minimisation (Colombian Ley 1581/2012).
- Chats are saved to localStorage only after explicit consent (key riwi-consentimiento); why: nothing is kept without the user knowing and agreeing.
- High-impact questions (admission, scholarship, health) return tipo "derivar" before FAQ matching, and every answer carries a "regla"; why: the assistant informs and hands off, never decides, and explains itself.
- OpenRouter is called only from src/lib/riwi-ia.server.ts via the official @openrouter/sdk with OPENROUTER_API_KEY; why: the key must never reach the browser bundle.
- Users pick the model from /api/modelos (only :free ids with zero prompt/completion prices, text in/out); the server re-validates the free condition on every chat request and never falls back to a paid model; why: user requirement, no unexpected charges. Default: Recursive Flint free (recursive/flint-v1.1:free while recursive/flint:free is absent).
- Flint always streams long reasoning before content (tens of seconds); the server emits \u0000PENSANDO pulses while reasoning and the client shows a thinking state with a silence-reset timeout; why: without it, requests look frozen and get aborted before the answer.
