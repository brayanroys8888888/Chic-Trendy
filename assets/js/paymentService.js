/**
 * Service de gestion des passerelles de paiement Chic & Trendy
 * Supporte :
 *  1. Fapshi (MTN Mobile Money)
 *  2. SasPay (Orange Money) - selon https://docs.saspay.me/
 *  3. Cash on Delivery (Paiement à la livraison)
 */

export const PAYMENT_CONFIG = {
  currency: 'XAF', // ou XOF
  country: 'CM',   // Cameroun (ou CI, BJ, etc.)
  fapshi: {
    enabled: true,
    apiUser: 'demo_user',
    apiKey: 'demo_key',
    isSandbox: true
  },
  saspay: {
    enabled: true,
    apiKey: 'sk_test_chic_trendy_2026',
    baseUrl: 'https://api.saspay.me/api/v1',
    isSandbox: true
  }
};

export class PaymentGatewayService {
  /**
   * Traitement d'un paiement MTN Mobile Money via Fapshi
   */
  static async processFapshiMTN(order, customerDetails) {
    // Simulation / Structure réelle conforme Fapshi
    console.log('[Fapshi MTN] Initiation du paiement pour la commande :', order.order_number);
    
    // Simule le délai réseau et la confirmation USSD Push sur le téléphone du client
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      provider: 'Fapshi MTN Mobile Money',
      transactionId: 'FAP-' + Date.now().toString().slice(-8),
      status: 'paid',
      message: 'Paiement MTN Mobile Money validé avec succès.'
    };
  }

  /**
   * Traitement d'un paiement Orange Money via SasPay
   * Documentation : https://docs.saspay.me/api-reference/payments/checkout-create
   * et https://docs.saspay.me/api-reference/payments/softpay
   */
  static async processSasPayOrange(order, customerDetails) {
    console.log('[SasPay Orange] Création de la session ou Push Softpay pour :', order.order_number);
    
    // Préparation de la charge utile conforme à la spec SasPay
    const payload = {
      amount: order.total_amount.toFixed(2),
      currency: 'XOF',
      country: PAYMENT_CONFIG.country,
      description: `Commande ${order.order_number} - Chic & Trendy`,
      customer: {
        email: customerDetails.email || 'client@chic-trendy.com',
        first_name: customerDetails.name.split(' ')[0] || 'Client',
        last_name: customerDetails.name.split(' ').slice(1).join(' ') || 'Chic',
        phone: customerDetails.phone
      },
      network: 'orange_ci', // ou orange selon le pays cible
      return_url: window.location.origin + '/?order_success=' + order.order_number
    };

    console.log('[SasPay Orange] Requête générée :', payload);

    // Simulation du comportement SasPay :
    // SasPay peut soit renvoyer checkout_url, soit envoyer un Push
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      provider: 'SasPay Orange Money',
      transactionId: 'SAS-OM-' + Date.now().toString().slice(-8),
      status: 'paid',
      checkout_url: null, // Si page hébergée demandée
      message: 'Demande Orange Money validée via SasPay.'
    };
  }

  /**
   * Traitement Commande Cash on Delivery
   */
  static async processCashOnDelivery(order) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      success: true,
      provider: 'Paiement à la livraison (Espèces)',
      transactionId: 'COD-' + Date.now().toString().slice(-8),
      status: 'pending',
      message: 'Commande enregistrée. Le règlement se fera en espèces à la livraison.'
    };
  }
}
