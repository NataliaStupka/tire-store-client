import { Link } from "react-router-dom";
import clsx from "clsx";
import s from "./ProductDetailsPage.module.css";

import LoaderComponent from "../../components/Loader/Loader";
import { CONTACTS } from "../../constant/contacts";

import { useProductDetailsPage } from "../../hooks/useProductDetailsPage";

import { useSelector } from "react-redux";
import { selectUserRole } from "../../redux/auth/selectors";

import { Seo } from "../../components/Seo/Seo";
import { createProductSlug } from "../../utils/createProductSlug"; // seo

export const ProductDetailsPage = () => {
  const { product, isTire, isRim, isLoading, isError, goBackLink } =
    useProductDetailsPage();

  const userRole = useSelector(selectUserRole);

  if (isLoading) {
    return <LoaderComponent />;
  }
  if (isError || !product) {
    return (
      <section className={s.details}>
        {/* Закриваємо помилкову картку від індексації */}
        <Seo title="Товар не знайдено" noindex={true} />

        <div className={clsx("container", s.errorContainer)}>
          <Link to={goBackLink.current} className={s.goBack}>
            ← Повернутися назад
          </Link>
          <p>Не вдалося завантажити дані. Спробуйте ще раз.</p>
        </div>
      </section>
    );
  }

  // const price = product.price;
  const {
    _id,
    title,
    price,
    currency,
    priceUah,
    image,
    producer,
    size,
    modelTire,
    tireType,
    loadIndex,
    layering,
    diskModel,
    instock,
  } = product;

  const productSlug = createProductSlug(product);

  //відображає поле "Виробник" лише якщо воно є
  // const isProducer = !!product.producer;

  // ?????? тому що прибрали поля в формі
  const sizeLower = (size || "").toLowerCase();
  const hasPrefix =
    sizeLower.startsWith("шина") || sizeLower.startsWith("диск");
  const hasModel = modelTire && sizeLower.includes(modelTire.toLowerCase());
  const hasProducer = producer && sizeLower.includes(producer.toLowerCase());

  // Формуємо красиву SEO-назву та опис під шину або диск
  // const seoProductName = isTire
  //   ? `Шина ${size || ""} ${modelTire || ""} ${producer || ""}`
  //       .replace(/\s+/g, " ") // прибирає зайві пробіли, залишає лише один пробіл
  //       .trim() //обрізає випадкові пробіли на початку та в кінці
  //   : `Диск R${size || ""} ${diskModel || ""} ${producer || ""}`
  //       .replace(/\s+/g, " ")
  //       .trim();
  const seoProductName = isTire
    ? `${hasPrefix ? "" : "Шина"} ${size || ""} ${hasModel ? "" : modelTire || ""} ${hasProducer ? "" : producer || ""}`
        .replace(/\s+/g, " ")
        .trim()
    : `${hasPrefix ? "" : "Диск"} ${size || ""} ${hasProducer ? "" : producer || ""}`
        .replace(/\s+/g, " ")
        .trim();

  const seoTitle = `Купити ${seoProductName} — ціна, характеристики`;
  // const seoDescription = `Замовити ${seoProductName} (${title}) в інтернет-магазині Tire Store. Ціна: ${price} грн. Доставка по Україні.`;
  const seoDescription = `Замовити ${seoProductName} (${title}) в інтернет-магазині Tire Store. Офіційний дилер, допомога з підбором, доставка по Україні.`;

  // Schema.org для Google (ціна, валюта, бренд, наявність), паспорт товару
  const seoProductSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: seoProductName,
    image: image || undefined,
    description: seoDescription,
    sku: _id,
    ...(producer && {
      brand: {
        "@type": "Brand",
        name: producer,
      },
    }),
    offers: {
      "@type": "Offer",
      url: `https://tire-store-client.vercel.app/product/${productSlug}`,
      priceCurrency: "UAH",
      price: priceUah,
      availability: instock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <section className={s.details}>
      {/* Підключаємо SEO-теги та JSON-LD */}
      <Seo
        title={seoTitle}
        description={seoDescription}
        canonicalPath={`/product/${productSlug}`}
        image={image}
        schema={seoProductSchema}
      />

      <div className={clsx("container", s.detailsInner)}>
        <Link to={goBackLink.current} className={s.goBack}>
          ← Назад до каталогу
        </Link>

        <p className={s.pageTitle}>Деталі про {isTire ? "шину" : "диск"}.</p>

        <article className={s.detailsContainer}>
          <div className={s.leftColumn}>
            <div className={s.imageWrapper}>
              <img
                src={image}
                alt={
                  isTire
                    ? `Шина ${producer ?? ""} ${size ?? ""} ${modelTire ?? ""}`
                    : `Диск ${producer ?? ""} R${size ?? ""}`.trim()
                }
                className={s.image}
              />
            </div>

            {/* Блок замовлення та консультації під фото */}
            <div className={s.orderBlock}>
              <p className={s.orderTitle}>
                Консультація та замовлення:
              </p>

              <div className={s.contactRow}>
                <a href={CONTACTS.phoneHrefK} className={s.contactLink}>
                  {CONTACTS.phoneDisplayK}
                </a>
              </div>

              <div className={s.contactRow}>
                <a href={CONTACTS.phoneHrefV} className={s.contactLink}>
                  {CONTACTS.phoneDisplayV}
                </a>
              </div>

              <div className={s.messengerRow}>
                <a
                  href={CONTACTS.viberHref}
                  target="_blank"
                  rel="noreferrer"
                  className={s.messengerLink}
                >
                  Viber
                </a>
                <span className={s.dot}>·</span>
                <a
                  href={CONTACTS.telegramHref}
                  target="_blank"
                  rel="noreferrer"
                  className={s.messengerLink}
                >
                  Telegram
                </a>
              </div>

                <p className={s.metaInfo}>
                 {CONTACTS.deliveryInfo}
              </p>
            </div>
          </div>

          <div className={s.info}>
            {/* name */}
            {isTire ? (
              <h1 className={s.name}>
                {size}{" "}
                {!hasModel && modelTire && (
                  <span className={s.model}>{modelTire}</span>
                )}{" "}
                {!hasProducer && producer && (
                  <span className={s.producer}>{producer}</span>
                )}
              </h1>
            ) : (
              <h1 className={s.name}>
                {size}{" "}
                {!hasProducer && producer && (
                  <span className={s.producer}>{producer}</span>
                )}
              </h1>
            )}

            {typeof instock === "boolean" && (
              <div className={s.availability}>
                <span
                  className={instock ? s.stockDot : s.stockDotUnavailable}
                  aria-hidden="true"
                />
                <span>{instock ? "В наявності" : "Уточнюйте наявність"}</span>
              </div>
            )}

            <div className={s.priceBlock}>
              <span className={s.priceLabel}>Вартість:</span>
              {userRole === "admin" ? (
                currency === "UAH" ? (
                  <p className={s.price}>
                    Ціна: {priceUah?.toLocaleString("uk-UA")} грн
                  </p>
                ) : (
                  <div className={s.price}>
                    <p>
                      Ціна: {price} {currency || "USD"}
                    </p>
                    <p>У гривнях: {priceUah?.toLocaleString("uk-UA")} грн</p>
                  </div>
                )
              ) : (
                <p className={s.price}>
                  Ціна: {priceUah?.toLocaleString("uk-UA")} грн
                </p>
              )}
            </div>

            <div className={s.specifications}>
              <h2 className={s.specificationsTitle}>Характеристики</h2>
              <dl className={s.list}>
                {size && (
                  <div className={s.specRow}>
                    <dt>Розмір і найменування</dt>
                    <dd>
                      {product.size} {isRim && "(діаметр в дюймах)"}
                    </dd>
                  </div>
                )}

                {producer && (
                  <div className={s.specRow}>
                    <dt>Виробник:</dt>
                    <dd>{producer}</dd>
                  </div>
                )}

                {isTire && modelTire && (
                  <div className={s.specRow}>
                    <dt>Модель:</dt>
                    <dd>{modelTire}</dd>
                  </div>
                )}

                {isTire && tireType && (
                  <div className={s.specRow}>
                    <dt>Тип:</dt>
                    <dd>{tireType.toUpperCase()}</dd>
                  </div>
                )}

                {/* ???????????? окремо? */}
                {isTire && (loadIndex || layering) && (
                  <div className={s.specRow}>
                    <dt className={s.longLabel}>
                      Індекс навантаження / слойність:
                    </dt>
                    <dd> {loadIndex || layering}</dd>
                  </div>
                )}
                {/* 
                {isTire && loadIndex && (
                  <div className={s.specRow}>
                    <dt>Індекс навантаження</dt>
                    <dd>{loadIndex}</dd>
                  </div>
                )}

                {isTire && layering && (
                  <div className={s.specRow}>
                    <dt>Слойність шини</dt>
                    <dd>{layering}</dd>
                  </div>
                )} */}

                {/* тут ↓ перевірити чи не задіяно layering в дисках???? чи це тільки для шини, тоді видалити */}
                {/* {layering && (
                  <div className={s.specRow}>
                    <dt>Слойність шини:</dt>
                    <dd>{layering}</dd>
                  </div>
                )} */}

                {isRim && diskModel && (
                  <div className={s.specRow}>
                    <dt>Найменування та приєднувальні розміри</dt>
                    <dd>{diskModel}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
