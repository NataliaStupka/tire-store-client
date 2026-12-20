import { CONTACTS } from "../../constant/contacts";
import s from "./ContactBar.module.css";

export const ContactBar = () => {
  return (
    <div className={s.contactBar}>
      <p className={s.label}>Консультація та замовлення:</p>

      <div className={s.phonesRow}>
        {/* <a href={CONTACTS.phoneHrefK} className={s.phone}>
          {CONTACTS.phoneDisplayK}
        </a> */}
        <div className={s.kyivstarBlock}>
          <a href={CONTACTS.phoneHrefK} className={s.phone}>
            {CONTACTS.phoneDisplayK}
          </a>
          <div className={s.messengersRow}>
            <a
              href={CONTACTS.viberHref}
              target="_blank"
              rel="noreferrer"
              className={s.messenger}
            >
              Viber
            </a>
            <span className={s.sep}>·</span>
            <a
              href={CONTACTS.telegramHref}
              target="_blank"
              rel="noreferrer"
              className={s.messenger}
            >
              Telegram
            </a>
          </div>
        </div>
        
        {/* <span className={s.sep}>·</span> */}
        <a href={CONTACTS.phoneHrefV} className={s.phone}>
          {CONTACTS.phoneDisplayV}
        </a>
      </div>
    </div>
  );
};
