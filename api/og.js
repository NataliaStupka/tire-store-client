//Serverless Function
//спрацьовує коли посилання на продукт відкриває бот Telegram, Viber або Facebook (завдяки правилу в vercel.json)

export default async function handler(req, res) {
  const { slug } = req.query; // забирає з адреси назву продукту
  const productId = slug ? slug.split('-').pop() : null; // id

  try {
    const apiRes = await fetch(`https://tire-store-server.onrender.com/tires/${productId}`);
    const json = await apiRes.json();
    const product = json.data?.tire || json.data || json;

    const isRim = product?.category === 'rims' || product?.title === 'rims'; //збирає заголовок
    const productTitle = isRim
      ? `Диск R${product?.size || ''} ${product?.producer || ''}`.replace(/\s+/g, ' ').trim()
      : `Шина ${product?.size || ''} ${product?.modelTire || ''} ${product?.producer || ''}`.replace(/\s+/g, ' ').trim();

    const fullTitle = product?.title
      ? `Купити ${productTitle} | Tire Store`
      : 'Шини для спецтехніки та легкових авто | Tire Store';
    const description = `Замовити ${productTitle} в інтернет-магазині Tire Store. Доставка по Україні.`;
    const image = product?.image || 'https://tire-store-client.vercel.app/img/og-default.jpg';

    // формує mini HTML - сторінку, в <head> в якій прописані теги og:title, og:description та og:image з фото цього продукту
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(`<!doctype html>
<html lang="uk">
  <head>
    <meta charset="UTF-8" />
    <title>${fullTitle}</title>
    <meta property="og:type" content="product" />
    <meta property="og:title" content="${fullTitle}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
  </head>
  <body><h1>${fullTitle}</h1></body>
</html>`);
  } catch (e) {
    res.redirect(302, '/');
  }
}