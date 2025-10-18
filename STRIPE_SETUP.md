# Configuration Stripe pour FlipManager

Ce document explique comment configurer Stripe pour accepter les paiements dans FlipManager.

## Configuration du Webhook Stripe

Pour que les paiements soient traités correctement, vous devez configurer un webhook Stripe qui notifiera votre application lors des événements de paiement.

### Étapes de configuration:

1. **Connectez-vous à votre Dashboard Stripe**
   - Allez sur https://dashboard.stripe.com

2. **Accédez à la section Webhooks**
   - Dans le menu de gauche, cliquez sur "Développeurs"
   - Puis cliquez sur "Webhooks"

3. **Ajoutez un nouveau endpoint**
   - Cliquez sur "Ajouter un endpoint"
   - URL de l'endpoint: `https://kbktunhylubirdedcouf.supabase.co/functions/v1/stripe-webhook`
   - Description: "FlipManager Payment Webhook"

4. **Sélectionnez les événements à écouter**
   Cochez les événements suivants:
   - `checkout.session.completed` - Quand un paiement est complété
   - `customer.subscription.updated` - Quand un abonnement est mis à jour
   - `customer.subscription.deleted` - Quand un abonnement est annulé

5. **Récupérez votre clé de signature webhook**
   - Après avoir créé le webhook, Stripe vous donnera une clé de signature (commence par `whsec_`)
   - Copiez cette clé

6. **Configurez la variable d'environnement**
   - Dans votre projet Supabase, allez dans "Project Settings" > "Edge Functions" > "Secrets"
   - Ajoutez une nouvelle variable: `STRIPE_WEBHOOK_SECRET` avec la valeur de votre clé webhook

## Flux de paiement

1. L'utilisateur clique sur "Passer à Pro" ou "Passer à Enterprise"
2. Une session de checkout Stripe est créée via l'edge function `create-checkout-session`
3. L'utilisateur est redirigé vers Stripe Checkout pour effectuer le paiement
4. Après un paiement réussi, Stripe envoie un événement au webhook
5. Le webhook met à jour l'abonnement de l'utilisateur dans la base de données
6. L'utilisateur est redirigé vers l'application avec son nouveau plan actif

## Test en mode développement

Stripe fournit un CLI pour tester les webhooks localement:

```bash
stripe listen --forward-to https://kbktunhylubirdedcouf.supabase.co/functions/v1/stripe-webhook
```

## Prix des plans

- **Plan Pro**: 49$ USD/mois
- **Plan Enterprise**: 490$ USD/an (économisez 98$ par an)

## Support

Pour toute question concernant la configuration de Stripe, consultez:
- Documentation Stripe: https://stripe.com/docs/webhooks
- Documentation Supabase Edge Functions: https://supabase.com/docs/guides/functions
