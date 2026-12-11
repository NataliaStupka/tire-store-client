
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  selectExchangeRates,
  selectExchangeRatesError,
  selectExchangeRatesLoading,
} from "../../redux/exchangeRates/selectors";
import { fetchExchangeRates } from "../../redux/exchangeRates/operations";

import s from "./ExchangeRates.module.css";

export const ExchangeRates = () => {
  const dispatch = useDispatch();

  const rates = useSelector(selectExchangeRates);
  const isLoading = useSelector(selectExchangeRatesLoading);
  const error = useSelector(selectExchangeRatesError);

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchExchangeRates());
  }, [dispatch]);

// закриває мобільний список, коли ширина вікна стає більшою за 767 px.
  useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth > 767) {
      setIsOpen(false);
    }
  };
  window.addEventListener("resize", handleResize);
  return () => window.removeEventListener("resize", handleResize);
}, []);

  const formatRate = (rate) =>
    rate?.toLocaleString("uk-UA", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    });

  return (
    <div className={s.exchangeRates}>
      {/* Для великого екрана */}
      <div className={s.desktopRates}>
        {isLoading && !rates.USD ? (
          <p className={s.message}>Завантаження курсів...</p>
        ) : error && !rates.USD ? (
          <p className={s.error}>Не вдалося завантажити курси</p>
        ) : (
          <>
            <div className={s.rateItem}>
              <span>USD</span>
              <strong>{formatRate(rates.USD)}</strong>
            </div>

            <div className={s.rateItem}>
              <span>EUR</span>
              <strong>{formatRate(rates.EUR)}</strong>
            </div>

            <div className={s.rateItem}>
              <span>PLN</span>
              <strong>{formatRate(rates.PLN)}</strong>
            </div>
          </>
        )}
      </div>

      {/* Для маленького екрана */}
      <button
        type="button"
        className={s.mobileToggle}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        Курси валют
        <span className={`${s.arrow} ${isOpen ? s.arrowOpen : ""}`}>
          ▼
        </span>
      </button>

      {isOpen && (
        <div className={s.mobileRates}>
          {isLoading && !rates.USD ? (
            <p className={s.message}>Завантаження курсів...</p>
          ) : error && !rates.USD ? (
            <p className={s.error}>Не вдалося завантажити курси</p>
          ) : (
            <>
              <div className={s.rateItem}>
                <span>USD</span>
                <strong>{formatRate(rates.USD)}</strong>
              </div>

              <div className={s.rateItem}>
                <span>EUR</span>
                <strong>{formatRate(rates.EUR)}</strong>
              </div>

              <div className={s.rateItem}>
                <span>PLN</span>
                <strong>{formatRate(rates.PLN)}</strong>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
