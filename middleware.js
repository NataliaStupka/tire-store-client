// щоб Telegram підтягував окреме фото і назву для кожного товару, @vercel/edge

import { next } from '@vercel/edge';

// Список ботів соцмереж та месенджерів
const BOT_REGEX = /telegrambot|viber|facebookexternalhit|twitterbot|whatsapp|linkedinbot|slackbot/i;

export const config = {
  // Запускаємо лише для сторінок товарів
  matcher: '/product/:path*',
};

export default async function middleware(request) {
  const userAgent = request.headers.get('user-agent') || '';

  // Якщо це звичайний покупець або Google — пропускаємо стандартний React-сайт
  if (!BOT_REGEX.test(userAgent)) {
    return next();
  }

  try {
    const url = new URL(request.url);
    // Витягуємо чистий MongoDB ID після останнього дефіса
    const slug = url.pathname.split('/').pop();
    const productId = slug.split('-').pop();

    // Запитуємо дані конкретної шини/диска з вашого бекенду Render
    const apiRes = await fetch(`https://onrender.com{productId}`);
    if (!apiRes.ok) return next();

    const json = await apiRes.json();
    // Перевіряємо структуру відповіді вашого API (data.tire або data)
    const product = json.data?.tire || json.data || json;
    if (!product || !product.title) return next();

    const isRim = product.category === 'rims' || product.title === 'rims';
    const productTitle = isRim
      ? `Диск R${product.size || ''} ${product.producer || ''}`.replace(/\s+/g, ' ').trim()
      : `Шина ${product.size || ''} ${product.modelTire || ''} ${product.producer || ''}`.replace(/\s+/g, ' ').trim();

    const fullTitle = `Купити ${productTitle} | Tire Store`;
    const description = `Замовити ${productTitle} в інтернет-магазині Tire Store. Допомога з підбором та доставка по Україні.`;
    const image = product.image || 'https://vercel.app';

    // Віддаємо боту месенджера легкий HTML із точними Open Graph тегами цього товару
    const html = `<!doctype html>
<html lang="uk">
  <head>
    <meta charset="UTF-8" />
    <title>${fullTitle}</title>
    <meta name="description" content="${description}" />
    <meta property="og:type" content="product" />
    <meta property="og:title" content="${fullTitle}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url.href}" />
    <meta property="og:image" content="${image}" />
  </head>
  <body>
    <h1>${fullTitle}</h1>
    <img src="${image}" alt="${productTitle}" />
  </body>
</html>`;

    return new Response(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (error) {
    return next();
  }
}