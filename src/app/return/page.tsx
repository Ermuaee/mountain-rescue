'use client';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { Button, Card, Field, Page, inputCls } from '@/components/ui';
import { useRoutes } from '@/components/useRoutes';
import { routeName } from '@/lib/routes';
import { buildICS, clearPlan, loadPlan, savePlan, type ReturnPlan } from '@/lib/returnPlan';

const SOURCE_ALMATY_HIKE = 'https://informburo.kz/novosti/v-almaty-turisty-mogut-zaranee-zaregistrirovat-poxod-v-gory-cerez-specialnyi-sait';

function localInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function ReturnPage() {
  const { lang, toast } = useApp();
  const L = (ru: string, kk: string, en: string) => ({ ru, kk, en }[lang]);
  const { routes } = useRoutes();
  const [plan, setPlan] = useState<ReturnPlan | null>(null);
  const [route, setRoute] = useState('kok-zhailau');
  const [returnAt, setReturnAt] = useState(() => localInput(new Date(Date.now() + 5 * 3600_000)));
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => { setPlan(loadPlan()); const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);

  const rName = (slug: string) => { const r = routes.find((x) => x.slug === slug); return r ? routeName(r, lang) : slug; };
  const fmt = (iso: string) => new Date(iso).toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const planText = useMemo(() => plan ? L(
    `Я иду в горы: ${rName(plan.route)}. Планирую вернуться до ${fmt(plan.returnAt)}. Если я не выйду на связь до этого времени и не отвечаю на звонки — позвони 112 и сообщи мой маршрут.`,
    `Мен тауға барамын: ${rName(plan.route)}. ${fmt(plan.returnAt)} дейін оралуды жоспарлап отырмын. Осы уақытқа дейін хабарласпасам және қоңырауға жауап бермесем — 112-ге қоңырау шалып, маршрутымды айт.`,
    `I am going hiking: ${rName(plan.route)}. I plan to be back by ${fmt(plan.returnAt)}. If I have not checked in by then and do not answer calls, call 112 and tell them my route.`,
  ) : '', [plan, lang, routes]); // eslint-disable-line react-hooks/exhaustive-deps

  const create = () => {
    const at = new Date(returnAt);
    if (isNaN(at.getTime()) || at.getTime() < Date.now() + 10 * 60_000) { toast(L('Укажите время позже текущего', 'Қазіргіден кейінгі уақытты көрсетіңіз', 'Pick a time later than now')); return; }
    const p: ReturnPlan = { route, returnAt: at.toISOString(), contactName: contactName.slice(0, 60), contactPhone: contactPhone.replace(/[^\d+]/g, '').slice(0, 16), createdAt: new Date().toISOString() };
    savePlan(p); setPlan(p);
  };

  const downloadICS = () => {
    if (!plan) return;
    const ics = buildICS(plan, L('Отметьтесь: вы вернулись с гор?', 'Белгі қойыңыз: таудан оралдыңыз ба?', 'Check in: are you back from the mountains?'), planText);
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'return-reminder.ics'; a.click();
    URL.revokeObjectURL(url);
  };

  const smsLink = (text: string) => `sms:${plan?.contactPhone ?? ''}?&body=${encodeURIComponent(text)}`;

  const sendLocation = () => {
    if (!plan) return;
    const go = (lat?: number, lng?: number) => {
      const coords = lat !== undefined ? `\n${L('Мои координаты', 'Менің координаталарым', 'My coordinates')}: ${lat.toFixed(5)}, ${lng!.toFixed(5)} https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lng!.toFixed(5)}` : '';
      window.location.href = smsLink(L('Я задерживаюсь в горах.', 'Мен тауда кешігіп жатырмын.', 'I am delayed in the mountains.') + ` ${rName(plan.route)}.` + coords);
    };
    if (!('geolocation' in navigator)) return go();
    navigator.geolocation.getCurrentPosition((p) => go(p.coords.latitude, p.coords.longitude), () => go(), { enableHighAccuracy: true, timeout: 15000 });
  };

  const left = plan ? new Date(plan.returnAt).getTime() - now : 0;
  const overdue = plan && left <= 0;
  const hh = Math.floor(Math.abs(left) / 3600_000), mm = Math.floor((Math.abs(left) % 3600_000) / 60_000);

  return (
    <Page title={L('Таймер возвращения', 'Оралу таймері', 'Return timer')}
      subtitle={L(
        'Укажите маршрут и время, к которому вы точно вернётесь. Сообщите план близкому человеку и поставьте напоминание в календарь телефона. Если вы не отметитесь, близкий будет знать, что пора звонить 112.',
        'Маршрут пен міндетті түрде оралатын уақытты көрсетіңіз. Жоспарды жақын адамға айтып, телефон күнтізбесіне еске салғыш қойыңыз. Белгі қоймасаңыз, жақыныңыз 112-ге қоңырау шалу керегін біледі.',
        'Set your route and the time you will definitely be back. Share the plan with someone close and add a reminder to your phone calendar. If you do not check in, they will know it is time to call 112.',
      )}>
      {!plan ? (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Card>
            <div className="space-y-4">
              <Field label={L('Маршрут', 'Маршрут', 'Route')}>
                <select className={inputCls} value={route} onChange={(e) => setRoute(e.target.value)}>{routes.map((r) => <option key={r.slug} value={r.slug}>{routeName(r, lang)}</option>)}</select>
              </Field>
              <Field label={L('Контрольное время возвращения', 'Оралудың бақылау уақыты', 'Check-in deadline')}>
                <input type="datetime-local" className={inputCls} value={returnAt} onChange={(e) => setReturnAt(e.target.value)} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={L('Кому сообщить (имя)', 'Кімге хабарлау (аты)', 'Who to tell (name)')}><input className={inputCls} value={contactName} onChange={(e) => setContactName(e.target.value)} maxLength={60} /></Field>
                <Field label={L('Телефон', 'Телефон', 'Phone')}><input type="tel" className={inputCls} value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+7 7__ ___ __ __" /></Field>
              </div>
              <Button onClick={create} className="w-full">{L('Запустить таймер', 'Таймерді іске қосу', 'Start the timer')}</Button>
              <p className="text-xs text-graphite-500">{L('Данные хранятся только на этом телефоне и никуда не отправляются.', 'Деректер тек осы телефонда сақталады және ешқайда жіберілмейді.', 'Data stays on this phone and is not sent anywhere.')}</p>
            </div>
          </Card>
          <Card tone="quiet">
            <h2 className="font-display text-lg font-bold">Almaty Hike</h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite-300">{L(
              'По приказу МЧС РК № 363 от 27 августа 2025 года туристы должны заранее сообщать о посещении труднодоступных и опасных мест. В Алматы для этого работает онлайн-сервис Almaty Hike: в нём можно зарегистрировать маршрут, и спасатели будут знать о походе.',
              'ҚР ТЖМ-нің 2025 жылғы 27 тамыздағы № 363 бұйрығы бойынша туристер қолжетімсіз және қауіпті жерлерге баратыны туралы алдын ала хабарлауы керек. Алматыда ол үшін Almaty Hike онлайн-сервисі жұмыс істейді: онда маршрутты тіркеуге болады, құтқарушылар жорық туралы біледі.',
              'Under Emergency Ministry order No. 363 of 27 August 2025, hikers must notify in advance about visiting remote and dangerous places. In Almaty this is done through the Almaty Hike online service, where you register your route so rescuers know about your hike.',
            )}</p>
            <a href={SOURCE_ALMATY_HIKE} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-glacier-300 hover:underline">{L('Подробнее о сервисе (Informburo.kz)', 'Сервис туралы толығырақ (Informburo.kz)', 'More about the service (Informburo.kz)')}</a>
            <p className="mt-2 text-xs text-graphite-500">{L('Таймер не заменяет официальную регистрацию.', 'Таймер ресми тіркеуді алмастырмайды.', 'The timer does not replace official registration.')}</p>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Card tone={overdue ? 'alert' : 'default'}>
            <p className="text-sm text-graphite-300">{rName(plan.route)} · {L('вернуться до', 'дейін оралу', 'back by')} {fmt(plan.returnAt)}</p>
            <p className={`mt-2 font-display text-4xl font-bold tabular ${overdue ? 'text-signal' : 'text-glacier-300'}`}>
              {overdue ? `−${hh}:${String(mm).padStart(2, '0')}` : `${hh}:${String(mm).padStart(2, '0')}`}
            </p>
            <p className="mt-1 text-sm">{overdue ? L('Контрольное время прошло. Если вы в порядке — отметьтесь. Если нужна помощь — звоните 112.', 'Бақылау уақыты өтті. Бәрі жақсы болса — белгі қойыңыз. Көмек керек болса — 112.', 'The deadline has passed. If you are fine, check in. If you need help, call 112.') : L('осталось до контрольного времени', 'бақылау уақытына дейін қалды', 'left until the deadline')}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={() => { clearPlan(); setPlan(null); toast(L('Отлично, вы вернулись!', 'Керемет, оралдыңыз!', 'Great, you are back!')); }}>{L('Я вернулся', 'Мен оралдым', 'I am back')}</Button>
              {overdue && <a href="tel:112" className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-signal px-4 text-sm font-bold text-white"><Icon name="phone" size={16} /> 112</a>}
              <Button variant="ghost" onClick={sendLocation}><Icon name="pin" size={16} /> {L('Сообщить, что задерживаюсь', 'Кешігетінімді хабарлау', 'Tell them I am delayed')}</Button>
            </div>
          </Card>
          <Card>
            <h2 className="font-semibold">{L('Перед выходом', 'Шығар алдында', 'Before you go')}</h2>
            <ol className="mt-3 space-y-3 text-sm">
              <li>
                <p>1. {L('Отправьте план близкому', 'Жоспарды жақыныңызға жіберіңіз', 'Send the plan to someone close')}{plan.contactName && `: ${plan.contactName}`}</p>
                <a href={smsLink(planText)} className="mt-1.5 inline-flex min-h-[38px] items-center rounded-lg border border-white/15 px-3 text-sm font-semibold hover:border-glacier-400/60">{L('Открыть SMS', 'SMS ашу', 'Open SMS')}</a>
              </li>
              <li>
                <p>2. {L('Добавьте напоминание в календарь телефона — оно сработает, даже если сайт закрыт', 'Телефон күнтізбесіне еске салғыш қосыңыз — сайт жабық болса да іске қосылады', 'Add a reminder to your phone calendar — it works even if the site is closed')}</p>
                <button onClick={downloadICS} className="mt-1.5 inline-flex min-h-[38px] items-center rounded-lg border border-white/15 px-3 text-sm font-semibold hover:border-glacier-400/60">{L('Добавить в календарь (.ics)', 'Күнтізбеге қосу (.ics)', 'Add to calendar (.ics)')}</button>
              </li>
              <li>
                <p>3. {L('Зарегистрируйте поход в Almaty Hike', 'Жорықты Almaty Hike-та тіркеңіз', 'Register the hike in Almaty Hike')}</p>
                <a href={SOURCE_ALMATY_HIKE} target="_blank" rel="noreferrer" className="text-xs text-glacier-300 hover:underline">{L('Как это сделать', 'Қалай жасау керек', 'How to do it')}</a>
              </li>
            </ol>
            <p className="mt-4 text-xs text-graphite-500">{L('Сайт сам ничего не отправляет: сообщения уходят только когда вы нажимаете «Отправить» в SMS.', 'Сайт өзі ештеңе жібермейді: хабарламалар SMS-те «Жіберу» батырмасын басқанда ғана кетеді.', 'The site sends nothing by itself: messages go only when you press Send in SMS.')}</p>
          </Card>
        </div>
      )}
    </Page>
  );
}
