//Serverless Function
//спрацьовує коли посилання на продукт відкриває бот Telegram, Viber або Facebook (завдяки правилу в vercel.json)

export default async function handler(req, res) {
  const { slug } = req.query; // забирає з адреси назву продукту
  const productId = slug ? slug.split('-').pop() : null; // id

  try {
    const apiRes = await fetch(`https://tire-store-server.onrender.com/tires/${productId}`);
     if (!apiRes.ok) {
      return res.redirect(302, '/');
    }
    
    const json = await apiRes.json();
    const product = json.data?.tire || json.data || json;

 if (!product || !product._id) {
      return res.redirect(302, '/');
    }

    const isRim = product?.category === 'rims' || product?.title === 'rims'; //збирає заголовок
    const size = product.size || '';
       const producer = product.producer || '';
    const modelTire = product.modelTire || '';
    const sizeLower = size.toLowerCase();

    const hasPrefix = sizeLower.startsWith('шина') || sizeLower.startsWith('диск');
    const hasModel = modelTire && sizeLower.includes(modelTire.toLowerCase());
    const hasProducer = producer && sizeLower.includes(producer.toLowerCase());
    
    const productTitle = isRim
        ? `${hasPrefix ? '' : 'Диск'} ${size} ${hasProducer ? '' : producer}`
          .replace(/\s+/g, ' ')
          .trim()
      : `${hasPrefix ? '' : 'Шина'} ${size} ${hasModel ? '' : modelTire} ${hasProducer ? '' : producer}`
          .replace(/\s+/g, ' ')
          .trim();

   const fullTitle = `Купити ${productTitle} — ціна, характеристики | Tire Store`;
    const description = `Замовити ${productTitle} в інтернет-магазині Tire Store. Офіційний дилер, допомога з підбором, доставка по Україні.`;
    const siteUrl = 'https://tire-store-client.vercel.app';
    const image = product.image || `${siteUrl}/img/og-default.jpg`;
    const canonicalUrl = `${siteUrl}/product/${slug}`;

   const schemaJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: productTitle,
      image: image,
      description: description,
      sku: product._id,
      ...(producer && {
        brand: {
          '@type': 'Brand',
          name: producer,
        },
      }),
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'UAH',
        price: product.priceUah || product.price,
        availability: product.instock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      },
    });

    // формує mini HTML - сторінку, в <head> в якій прописані теги og:title, og:description та og:image з фото цього продукту
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(`<!doctype html>
<html lang="uk">
  <head>
    <meta charset="UTF-8" />
    <title>${fullTitle}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta property="og:type" content="product" />
    <meta property="og:title" content="${fullTitle}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <script type="application/ld+json">${schemaJson}</script>
  </head>
  <body>
    <main>
      <h1>${productTitle}</h1>
      <p>${description}</p>
      <ul>
        ${size ? `<li>Розмір і найменування: ${size}</li>` : ''}
        ${producer ? `<li>Виробник: ${producer}</li>` : ''}
        ${product.tireType ? `<li>Тип шини: ${product.tireType.toUpperCase()}</li>` : ''}
        ${product.diskModel ? `<li>Приєднувальні розміри: ${product.diskModel}</li>` : ''}
        <li>Наявність: ${product.instock ? 'В наявності' : 'Уточнюйте наявність'}</li>
      </ul>
    </main>
  </body>
</html>`);
  } catch (e) {
    res.redirect(302, '/');
  }
}