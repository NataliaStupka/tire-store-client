import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import s from "./ProductItem.module.css";
import clsx from "clsx";
import sprite from "../../assets/sprite.svg";

import { EditProductForm } from "../EditProductForm/EditProductForm";
import Modal from "../Modal/Modal";

import { selectUserRole } from "../../redux/auth/selectors";
import { useProductActions } from "../../hooks/useProductActions";

import { routes } from "../../routes/routes";

const categoryTranslation = {
  loader: "Шини для навантажувачів",
  industrial: "Індустріальні шини",
  agricultural: "Сільськогосподарські шини",
  car: "Шини для легкових автомобілів",
  rims: "Диски",
};

export const ProductItem = ({ product }) => {
  const {
    isFavorite,
    addToFavorites,
    removeFromFavorites,
    isProductOfDay,
    toggleProductOfDay,
    removeProduct,
    updateProduct,
    isOpenModal,
    openModal,
    closeModal,
  } = useProductActions(product);

  const location = useLocation();

  const userRole = useSelector(selectUserRole);

  // Розпаковуємо поля для зручності рендеру
  const {
    _id,
    title,
    size,
    modelTire: model = "",
    producer,
    price,
    currency,
    priceUah,

    category,
    tireType,
    loadIndex,
    layering,
    instock,
    diskModel,
    image,
  } = product;

  // ??? тому що прибрали поля в формі
  const sizeLower = (size || "").toLowerCase();
  const hasModel = model && sizeLower.includes(model.toLowerCase());
  const hasProducer = producer && sizeLower.includes(producer.toLowerCase());


  return (
    <div className={s.productItem}>
      {/* location -  pathname, search, hash , та ін. */}
      {/* location.pathname - /category/agricultural - шлях, звідки прийшов */}
      <Link
        // to={routes.product(_id)}
        to={routes.product(product)} //передаємо {} для формування повного URL
        // state={{ from: location.pathname }}
        state={{ from: `${location.pathname}${location.search}` }}
        className={s.link}
      >
        <img
          src={image}
          alt={
            title === "tire"
              ? `Шина ${producer ?? ""} ${size ?? ""} ${model ?? ""}`
                  .replace(/\s+/g, " ")
                  .trim()
              : `Диск ${producer ?? ""} R${size ?? ""}`
                  .replace(/\s+/g, " ")
                  .trim()
          }
          className={s.image}
        />

        <div className={s.info}>
          {title === "tire" ? (
            <h3>
           {size} {!hasModel && model && <span className={s.model}>{model}</span>}{" "}
      {!hasProducer && producer && <span className={s.producer}>{producer}</span>}
            </h3>
          ) : (
            <h3>
      {size} {!hasProducer && producer && <span className={s.producer}>{producer}</span>}
    </h3>
          )}

          <p>{categoryTranslation[category] ?? category}</p>

          {tireType && <p>Тип шини: {tireType.toUpperCase()} </p>}
          {layering && <p>Слойність шини: {layering} </p>}
          {loadIndex && <p>Індекс: {loadIndex} </p>}
          {product.category === "rims" && (
            <p>
              <span className={s.connectingSize}>Приєднувальні розміри:</span>{" "}
              {diskModel}{" "}
            </p>
          )}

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

          {typeof instock === "boolean" && (
            <p className={s.instock}>
              {instock ? "В наявності" : "Уточнюйте наявність"}{" "}
            </p>
          )}
        </div>
      </Link>

      {/* 💙  ⭐️ */}
      <div className={s.productActions}>
        <button
          className={s.heart}
          onClick={isFavorite ? removeFromFavorites : addToFavorites}
          type="button"
          aria-label={isFavorite ? "Видалити з обраного" : "Додати в обране"}
          title={isFavorite ? "Видалити з обраного" : "Додати в обране"}
        >
          <svg className={isFavorite ? clsx(s.svg, s.svgFavorite) : s.svg}>
            <use href={`${sprite}#${"icon-heart"}`} />
          </svg>
        </button>

        {/* ⭐️ */}
        {userRole === "admin" && (
          <button
            className={s.star}
            onClick={toggleProductOfDay}
            type="button"
            aria-label={
              isProductOfDay ? "Прибрати з товарів дня" : "Зробити товаром дня"
            }
            title={
              isProductOfDay ? "Прибрати з товарів дня" : "Зробити товаром дня"
            }
          >
            <svg
              className={
                isProductOfDay ? clsx(s.svg, s.svgProductOfDay) : s.svg
              }
            >
              <use href={`${sprite}#${"icon-star"}`} />
            </svg>
          </button>
        )}
      </div>

      {userRole === "admin" && (
        <div className={s.adminBtns}>
          <button
            className={`${s.button} ${s.editBtn}`}
            onClick={openModal}
            type="button"
            aria-label="Редагувати товар"
            title="Редагувати"
          >
            <svg className={s.svgAdmin}>
              <use href={`${sprite}#${"icon-edit"}`} />
            </svg>
          </button>

          <button
            className={`${s.button} ${s.deleteBtn}`}
            onClick={removeProduct}
            type="button"
            aria-label="Видалити товар"
            title="Видалити"
          >
            <svg className={s.svgAdmin}>
              <use href={`${sprite}#icon-delete`} />
            </svg>
          </button>
        </div>
      )}

      {isOpenModal && (
        <Modal title="Редагування" onClose={closeModal}>
          <EditProductForm product={product} onSubmit={updateProduct} />
        </Modal>
      )}
      {/*  </Link> */}
    </div>
  );
};

//product:
// category: "rims";
// createdAt: "2025-06-06T16:56:23.806Z";
// diskModel: "Kолесо дискове сталеве 16х17 160185 (6х205, dia 161, et -35)";
// // image: "https://res.cloudinary.com/deussughu/image/upload/v1749228984/tires/fxfgtkxhs20egkmhlpcb.jpg";
// imagePublicId: "tires/fxfgtkxhs20egkmhlpcb";
// instock: false;
// layering: "";
// loadIndex: "";
// // modelTire: "";
// // price: 16000;
// // producer: "DISK-img";
// // size: "today-7";
// tireType: "tt";
// // title: "tire";
// updatedAt: "2025-06-07T16:45:29.270Z";
// _id: "68431db7f78d402280db8805";
