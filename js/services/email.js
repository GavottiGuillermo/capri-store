const { setTimeout: sleep } = require('node:timers/promises');

const BUSINESS_NAME = process.env.BUSINESS_NAME || 'Capri Store';
const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

function getEmailStatus() {
  const missing = ['RESEND_API_KEY', 'RESEND_FROM_EMAIL'].filter(key => !process.env[key]?.trim());
  return { configured: missing.length === 0, missing };
}

function validRecipient(email) {
  const address = typeof email === 'string' ? email.trim() : '';
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address)) return null;
  return /^cliente\d*@mp\.com\.ar$/i.test(address) ? null : address;
}

async function sendEmail({ to, subject, text, paymentId, type, replyTo }) {
  const { configured, missing } = getEmailStatus();
  if (!configured || !to) {
    console.warn(`[correo] ${type} ${paymentId} omitido: ${configured ? 'destinatario no disponible' : `faltan ${missing.join(', ')}`}`);
    return;
  }

  const body = JSON.stringify({
    from: process.env.RESEND_FROM_EMAIL.trim(),
    to: [to],
    subject,
    text,
    reply_to: replyTo || undefined
  });

  let failure;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `capri/${type}/${paymentId}`
        },
        body,
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const { id } = await response.json();
        console.info(`[correo] ${type} ${paymentId} aceptado por Resend (${id})`);
        return;
      }

      await response.body?.cancel();
      failure = `HTTP ${response.status}`;
      if (response.status !== 429 && response.status < 500) break;
    } catch (error) {
      failure = error.name;
    }

    if (attempt === 1) await sleep(1000);
  }
  console.error(`[correo] ${type} ${paymentId} falló: ${failure}`);
}

function lineasDeProductos(payment) {
  const productos = (payment.additional_info?.items || []).map(item =>
    `- ${item.quantity || 1} × ${item.title || 'Artículo'}`
  );
  return productos.length ? ['', 'Productos:', ...productos] : [];
}

async function enviarConfirmacionCompra(customer, orderId, payment) {
  const to = validRecipient(customer.email) || validRecipient(payment.payer?.email);
  const nombre = customer.nombre || payment.payer?.first_name || 'Cliente';
  const text = [
    `Hola, ${nombre}.`,
    '',
    `Recibimos tu pago por el pedido ${orderId}.`,
    `Total pagado: ${currency.format(payment.transaction_amount)}`,
    ...lineasDeProductos(payment),
    '',
    'Te contactaremos para coordinar la entrega.',
    `Gracias por comprar en ${BUSINESS_NAME}.`
  ].join('\n');

  await sendEmail({
    to,
    subject: `Confirmación de pedido ${orderId} | ${BUSINESS_NAME}`,
    text,
    paymentId: payment.normalized_payment_id,
    type: 'confirmacion',
    replyTo: validRecipient(process.env.ADMIN_EMAIL)
  });
}

async function enviarAvisoCompraAdmin(customer, orderId, payment) {
  const nombre = [customer.nombre || payment.payer?.first_name, customer.apellido || payment.payer?.last_name]
    .filter(Boolean).join(' ') || 'Cliente web';
  const text = [
    `Se registró el pedido ${orderId} con pago aprobado.`,
    `Cliente: ${nombre}`,
    `Total pagado: ${currency.format(payment.transaction_amount)}`,
    ...lineasDeProductos(payment),
    '',
    'Podés consultar los datos del pedido en la pestaña Pedidos Web del panel de Capri.'
  ].join('\n');

  await sendEmail({
    to: validRecipient(process.env.ADMIN_EMAIL),
    subject: `Nuevo pedido ${orderId} | ${BUSINESS_NAME}`,
    text,
    paymentId: payment.normalized_payment_id,
    type: 'aviso-admin'
  });
}

async function enviarAlertaStock(customer, faltantes, payment) {
  const paymentId = payment.normalized_payment_id;
  const text = [
    'Se aprobó un pago, pero hay artículos sin stock y el pedido requiere revisión.',
    '',
    `Pago de Mercado Pago: ${paymentId}`,
    `Monto: ${currency.format(payment.transaction_amount)}`,
    `Artículos sin stock: ${faltantes.join(', ')}`,
    `Cliente: ${[customer.nombre, customer.apellido].filter(Boolean).join(' ')}`,
    `Correo: ${validRecipient(customer.email) || validRecipient(payment.payer?.email) || 'Sin correo'}`,
    `Teléfono: ${customer.telefono || payment.payer?.phone?.number || 'Sin teléfono'}`
  ].join('\n');

  await sendEmail({
    to: validRecipient(process.env.ADMIN_EMAIL),
    subject: `Pago con artículos sin stock | ${BUSINESS_NAME}`,
    text,
    paymentId,
    type: 'alerta-stock',
    replyTo: validRecipient(process.env.ADMIN_EMAIL)
  });
}

module.exports = { BUSINESS_NAME, getEmailStatus, enviarConfirmacionCompra, enviarAvisoCompraAdmin, enviarAlertaStock };
