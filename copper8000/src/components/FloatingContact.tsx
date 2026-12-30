/** ปุ่ม LINE / โทร ลอยมุมจอทุกหน้า — แอดมินเปิด/ปิดได้ที่หน้าตั้งค่า (โหลดค่าไม่ได้ = ไม่แสดง) */
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LINE_URL, PHONES } from '../contactInfo';
import { dataService } from '../data/service';
import { useT } from '../i18n';

const EVENT = 'copper8000:floating-contact';

/** แจ้งให้ปุ่มบนจอเปลี่ยนทันทีหลังแอดมินกดสวิตช์ */
export const announceFloatingContact = (active: boolean) =>
  window.dispatchEvent(new CustomEvent<boolean>(EVENT, { detail: active }));

const FloatingContact = () => {
  const t = useT();
  const { pathname } = useLocation();
  const [active, setActive] = useState(false);

  // เช็คใหม่ทุกครั้งที่เปลี่ยนหน้า — แอดมินปิดแล้ว คนที่เปิดเว็บค้างอยู่ก็เห็นผล
  useEffect(() => {
    let cancelled = false;
    dataService
      .getSettings()
      .then((s) => !cancelled && setActive(s.floating_contact))
      .catch(() => {});
    const onChange = (e: Event) => {
      cancelled = true; // ค่าที่เพิ่งกดใหม่กว่าค่าที่กำลังโหลด
      setActive((e as CustomEvent<boolean>).detail);
    };
    window.addEventListener(EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(EVENT, onChange);
    };
  }, [pathname]);

  if (!active) return null;
  const phone = PHONES[0];
  return (
    <div className="floating-contact">
      <a className="fc-btn fc-line" href={LINE_URL} target="_blank" rel="noreferrer" aria-label={t('floating.line')}>
        <span aria-hidden="true">💬</span>
        <span className="fc-label">LINE</span>
      </a>
      <a className="fc-btn fc-phone" href={`tel:${phone.tel}`} aria-label={`${t('floating.call')} ${phone.label}`}>
        <span aria-hidden="true">📞</span>
        <span className="fc-label">{phone.label}</span>
      </a>
    </div>
  );
};

export default FloatingContact;
