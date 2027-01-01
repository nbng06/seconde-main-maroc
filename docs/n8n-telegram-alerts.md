# Alertes Telegram + n8n (VPS Hostinger) — Sahla

Pourquoi **Telegram** plutôt que l'API WhatsApp Business de Meta pour les automatisations ?
- **100 % gratuit**, aucun compte Meta Business / validation de templates requis.
- Mise en place en **2 minutes** via `@BotFather`.
- Pour les échanges **acheteur ↔ vendeur**, on garde les liens directs `https://wa.me/...` sur le site (également **100 % gratuits**, sans API Meta).

---

## 1. Créer le bot Telegram (2 min)
1. Ouvre Telegram, cherche **`@BotFather`**, envoie `/newbot`.
2. Nomme-le par exemple **`Sahla Alertes`**, username **`sahla_alerts_bot`**.
3. Copie le **Bot Token**.
4. Envoie un message à ton bot (ex. `Bonjour`), puis ouvre :
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
   pour récupérer ton **`chat_id`**.

*(Bonus acheteurs : tu peux aussi créer un **canal Telegram public** du type `@SahlaMaroc` pour publier automatiquement les nouvelles pièces approuvées !)*

---

## 2. Les 4 workflows n8n recommandés (sur ton VPS Hostinger)

Dans **Supabase → Database → Webhooks**, crée des webhooks `POST` vers tes URLs Webhook n8n sur chaque événement `INSERT` :

| Événement Supabase | Table | Action n8n → Telegram |
|---|---|---|
| **Nouvelle annonce à valider** | `public.listings` (`status = 'pending_review'`) | Envoie un message sur ton Telegram privé avec marque, titre, prix (MAD), ville et lien direct vers `/admin` |
| **Nouvelle demande Sourcing** | `public.sourcing_requests` | Alerte Telegram instantanée avec prénom, ville, description, taille/mesures et budget |
| **Nouveau signalement** | `public.listing_reports` | Alerte modération avec motif, précisions et lien de l'annonce |
| **Annonce approuvée** | `public.listings` (`UPDATE` vers `status = 'active'`) | Publication automatique de la photo principale + prix + taille + lien sur le canal public `@SahlaMaroc` |

---

## 3. Format du nœud Telegram dans n8n
Dans n8n, ajoute simplement :
1. Nœud **`Webhook`** (méthode `POST`, authentifié par un header secret `x-sahla-webhook-secret`).
2. Nœud **`Telegram`** (`Send a text message` ou `Send a photo`) avec tes identifiants Bot API et ton `chat_id`.

Exemple de message pour une nouvelle annonce :
```text
Nouvelle annonce à modérer — Sahla

• {{ $json.body.record.title }}
• Prix : {{ $json.body.record.price_mad }} MAD
• Taille : {{ $json.body.record.size_label }} · {{ $json.body.record.city }}

Valider : https://nbng06.github.io/seconde-main-maroc/admin/
```
