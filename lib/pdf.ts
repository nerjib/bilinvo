import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Currency } from './currency';

export interface InvoiceData {
  trackingId: string;
  clientName: string;
  paymentLink?: string;
  items: Array<{
    description: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  currency: Currency;
  date: string;
  status?: 'pending' | 'paid' | 'overdue';
}

import { getProfile } from './api';

export const generateInvoiceHTML = async (data: InvoiceData) => {
  const profile = await getProfile();
  const brandColor = profile?.brand_color || '#0A84FF';
  const logoUrl = profile?.logo_url;
  const companyName = profile?.company_name || 'Bilinvo';

  return `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; position: relative; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid ${brandColor}; padding-bottom: 20px; margin-bottom: 40px; align-items: center; }
          .logo-container { display: flex; align-items: center; }
          .logo-img { width: 50px; height: 50px; border-radius: 8px; margin-right: 15px; }
          .logo-text { font-size: 28px; font-weight: bold; color: ${brandColor}; }
          .invoice-info { text-align: right; }
          .client-section { margin-bottom: 40px; }
          .client-label { font-size: 12px; text-transform: uppercase; color: #888; margin-bottom: 5px; }
          .client-name { font-size: 18px; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
          th { text-align: left; border-bottom: 1px solid #EEE; padding: 10px 0; color: #888; font-size: 12px; text-transform: uppercase; }
          td { padding: 15px 0; border-bottom: 1px solid #F9F9F9; }
          .total-section { text-align: right; border-top: 2px solid #EEE; padding-top: 20px; margin-bottom: 40px; }
          .total-label { font-size: 14px; color: #888; }
          .total-amount { font-size: 24px; font-weight: bold; color: ${brandColor}; margin-top: 5px; }
          .payment-section { background-color: #F2F9FF; padding: 20px; border-radius: 10px; border: 1px solid #D0E8FF; }
          .payment-title { font-size: 14px; font-weight: bold; color: ${brandColor}; margin-bottom: 10px; }
          .payment-link { color: ${brandColor}; text-decoration: none; word-break: break-all; font-size: 13px; }
          .footer { margin-top: 60px; font-size: 12px; color: #AAA; text-align: center; }
          
          .paid-stamp {
            position: absolute;
            top: 150px;
            right: 50px;
            border: 8px solid #4CAF50;
            color: #4CAF50;
            font-size: 40px;
            font-weight: bold;
            text-transform: uppercase;
            padding: 10px 20px;
            border-radius: 10px;
            transform: rotate(-15deg);
            opacity: 0.2;
            z-index: 100;
            user-select: none;
            pointer-events: none;
          }
        </style>
      </head>
      <body>
        ${data.status === 'paid' ? '<div class="paid-stamp">PAID</div>' : ''}
        <div class="header">
          <div class="logo-container">
            ${logoUrl ? `<img src="${logoUrl}" class="logo-img" />` : ''}
            <div class="logo-text">${companyName}</div>
          </div>
          <div class="invoice-info">
            <div style="font-weight: bold;">${data.trackingId}</div>
            <div>${data.date}</div>
          </div>
        </div>

        <div class="client-section">
          <div class="client-label">Billed To</div>
          <div class="client-name">${data.clientName}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${data.items.map(item => `
              <tr>
                <td>${item.description || 'Service/Product'}</td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right;">${data.currency.symbol}${item.price.toLocaleString()}</td>
                <td style="text-align: right;">${data.currency.symbol}${(item.quantity * item.price).toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-label">Grand Total</div>
          <div class="total-amount">${data.currency.symbol}${data.total.toLocaleString()}</div>
        </div>

        ${data.paymentLink ? `
          <div class="payment-section">
            <div class="payment-title">Payment Information</div>
            ${data.status === 'paid' 
              ? `<div style="font-size: 13px; color: #4CAF50; font-weight: bold;">Payment for this invoice has been received. Thank you!</div>`
              : `
                <div style="margin-bottom: 8px; font-size: 13px;">To pay this invoice, please use the link below:</div>
                <a href="${data.paymentLink}" class="payment-link">${data.paymentLink}</a>
              `
            }
          </div>
        ` : ''}

        <div class="footer">
          Thank you for your business!<br/>
          Generated via Bilinvo
        </div>
      </body>
    </html>
  `;
};

export const generateInvoicePDF = async (data: InvoiceData) => {
  try {
    const html = await generateInvoiceHTML(data);
    const { uri } = await Print.printToFileAsync({ html });
    return uri;
  } catch (err) {
    console.error('Error generating PDF:', err);
    return null;
  }
};

export const shareInvoice = async (uri: string) => {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
  } else {
    alert('Sharing is not available on this platform');
  }
};
