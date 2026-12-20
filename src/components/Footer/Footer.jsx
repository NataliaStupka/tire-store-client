import { useDispatch, useSelector } from "react-redux";
import { useModal } from "../../hooks/useModal";
import s from "./Footer.module.css";

import Modal from "../Modal/Modal";
import LoginForm from "../LoginForm/LoginForm";
import { CONTACTS } from "../../constant/contacts";

import { selectIsLoggedIn, selectUserRole } from "../../redux/auth/selectors";
import { logout } from "../../redux/auth/operations";

import sprite from "../../assets/sprite.svg";

export const Footer = () => {
  const dispatch = useDispatch();
  const { isOpenModal, openModal, closeModal } = useModal();

  const userRole = useSelector(selectUserRole);
  const isLoggedIn = useSelector(selectIsLoggedIn);

  const handleLogout = () => {
    dispatch(logout());
  };

  const showLoginButton = !isLoggedIn;
  const showLogoutButton = isLoggedIn && userRole === "admin";

  return (
    <footer className={s.footer}>
      <div className="container">
        <div className={s.footerContent}>
          {/* Ліва частина */}
          <div className={s.footerBrand}>
            <h2 className={s.logo}>
              Tires<span className={s.accent}>&amp;</span>Wheels
            </h2>

            <p className={s.footerDescription}>Шини для будь-якої техніки</p>
          </div>

          {/* Центральна частина */}
          <div className={s.footerInfo}>
            {/* <p>Міні-блог / поради з вибору шин — корисний для SEO</p> */}
            {/* <p>📦 Доставка і оплата (коротко про умови)</p> */}
            <p>🕒 Графік роботи: {CONTACTS.workHours}</p>

            <p className={s.footerContacts}>
              <span>📞 Контакти:</span>
              {/* <a href="mailto:info@tireswheels.com.ua">info@tireswheels.com.ua</a> |{" "} */}
              <span className={s.contactGroup}>
                <a href={CONTACTS.phoneHrefK} className={s.phoneWithIcon}>
                  <svg
                    className={s.operatorIcon}
                    width="15"
                    height="15"
                    aria-hidden="true"
                  >
                    <use href={`${sprite}#icon-kyivstar`} />
                  </svg>
                  <span>{CONTACTS.phoneDisplayK}</span>
                </a>
                <span className={s.separator}>(</span>
                <a href={CONTACTS.viberHref}>Viber</a>
                <span className={s.separator}>·</span>
                <a
                  href={CONTACTS.telegramHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  Telegram
                </a>
                <span className={s.separator}>)</span>
              </span>

              <span className={s.separator}>|</span>
              <a href={CONTACTS.phoneHrefV} className={s.phoneWithIcon}>
                <svg
                  className={s.operatorIcon}
                  width="15"
                  height="15"
                  aria-hidden="true"
                >
                  <use href={`${sprite}#icon-vodafone`} />
                </svg>
                <span>{CONTACTS.phoneDisplayV}</span>
              </a>
            </p>
          </div>

          {/* Права частина */}
          <div className={s.footerAdmin}>
            {showLoginButton && (
              <button
                className={s.btnAdmin}
                onClick={() => {
                  openModal();
                }}
              >
                Вхід для адміністратора.
              </button>
            )}

            {isOpenModal && (
              <Modal title="Адміністратор" onClose={closeModal}>
                <LoginForm closeModal={closeModal} />
              </Modal>
            )}

            {showLogoutButton && (
              <div className={s.logoutButton}>
                <button className={s.btnAdmin} onClick={handleLogout}>
                  Вийти з системи
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={s.footerBottom}>
          <p>
            © {new Date().getFullYear()} Tires
            <span className={s.accentAmpersand}>&amp;</span>Wheels. Усі права
            захищено.
          </p>
        </div>
      </div>
    </footer>
  );
};
