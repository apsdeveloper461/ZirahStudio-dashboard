"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { settingTabFromPath, settingTabs } from "@/app/data/settings";
import { fetchStoreSettings, updateStoreSettings, type StoreSettings } from "@/app/lib/api";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-[13px] font-semibold text-fb-ink">
      {label}
      <div className="mt-1.5 font-normal">{children}</div>
    </label>
  );
}

function inputClass(extra = "") {
  return `h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none focus:border-fb-pink ${extra}`;
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-2 text-left"
    >
      <span>
        <span className="block text-[13px] font-medium text-fb-ink">{label}</span>
        {hint ? <span className="block text-[11px] text-fb-mute">{hint}</span> : null}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-fb-pink" : "bg-[#d1d5db]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
}

function SaveButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="admin-btn admin-btn-primary mt-4" onClick={onClick}>
      Save Changes
    </button>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-[10px] border border-fb-line bg-white p-5">
      <h2 className="text-[15px] font-semibold text-fb-ink">{title}</h2>
      <div className="mt-4">{children}</div>
    </article>
  );
}

export default function SettingsPage() {
  const pathname = usePathname();
  const tab = settingTabFromPath(pathname);
  const [toast, setToast] = useState("");

  const [siteName, setSiteName] = useState("FemaleBazaar");
  const [tagline, setTagline] = useState("Innerwear for every you");
  const [email, setEmail] = useState("femalebazaar06@gmail.com");
  const [phone, setPhone] = useState("0300-0000000");
  const [currency, setCurrency] = useState("PKR");
  const [timezone, setTimezone] = useState("Asia/Karachi");
  const [dateFormat, setDateFormat] = useState("DD MMM YYYY");
  const [timeFormat, setTimeFormat] = useState("12-hour");
  const [logo, setLogo] = useState<string | null>(null);
  const [favicon, setFavicon] = useState<string | null>(null);

  const [live, setLive] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [maintenanceMsg, setMaintenanceMsg] = useState(
    "We will be back soon. Thank you for your patience.",
  );

  const [adminName, setAdminName] = useState("Admin");
  const [adminEmail, setAdminEmail] = useState("admin@femalebazaar.com");
  const [adminPhone, setAdminPhone] = useState("0300-0000000");
  const [adminPhoto, setAdminPhoto] = useState<string | null>(null);

  const [allowRegister, setAllowRegister] = useState(true);
  const [emailVerify, setEmailVerify] = useState(true);
  const [guestCheckout, setGuestCheckout] = useState(true);
  const [productReviews, setProductReviews] = useState(true);
  const [inventory, setInventory] = useState(true);
  const [lowStock, setLowStock] = useState(true);

  const [footer, setFooter] = useState(
    "© 2026 FemaleBazaar. All rights reserved.",
  );
  const [trackingId, setTrackingId] = useState("");

  const [storeAddress, setStoreAddress] = useState("DHA Phase 5, Lahore");
  const [storeCity, setStoreCity] = useState("Lahore");
  const [storeProvince, setStoreProvince] = useState("Punjab");

  const [cod, setCod] = useState(true);
  const [bank, setBank] = useState(true);
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountHolder, setBankAccountHolder] = useState("");
  const [bankDiscount, setBankDiscount] = useState("150");

  const [freeShipMin, setFreeShipMin] = useState("2500");
  const [defaultShip, setDefaultShip] = useState("200");
  const [leopard, setLeopard] = useState(true);
  const [tcs, setTcs] = useState(true);

  const [taxOn, setTaxOn] = useState(true);
  const [taxRate, setTaxRate] = useState("0");

  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [fromEmail, setFromEmail] = useState("noreply@femalebazaar.com");

  const [smsSender, setSmsSender] = useState("FEMALEBZ");
  const [smsProvider, setSmsProvider] = useState("None");

  const [facebook, setFacebook] = useState(
    "https://www.facebook.com/profile.php?id=61593338739253",
  );
  const [instagram, setInstagram] = useState(
    "https://www.instagram.com/femalebazaar06/",
  );
  const [tiktok, setTiktok] = useState("");

  const [metaTitle, setMetaTitle] = useState("FemaleBazaar | Innerwear for every you");
  const [metaDesc, setMetaDesc] = useState(
    "Shop bras, panties, and lingerie with comfort and confidence.",
  );

  function applySettings(item: Awaited<ReturnType<typeof fetchStoreSettings>>["item"]) {
    setSiteName(item.siteName);
    setTagline(item.tagline);
    setEmail(item.email);
    setPhone(item.phone);
    setCurrency(item.currency);
    setTimezone(item.timezone);
    setDateFormat(item.dateFormat);
    setTimeFormat(item.timeFormat);
    setLogo(item.logoUrl || null);
    setFavicon(item.faviconUrl || null);
    setLive(item.live);
    setMaintenance(item.maintenance);
    setMaintenanceMsg(item.maintenanceMsg);
    setAdminName(item.adminName);
    setAdminEmail(item.adminEmail);
    setAdminPhone(item.adminPhone);
    setAllowRegister(item.allowRegister);
    setEmailVerify(item.emailVerify);
    setGuestCheckout(item.guestCheckout);
    setProductReviews(item.productReviews);
    setInventory(item.inventory);
    setLowStock(item.lowStock);
    setFooter(item.footer);
    setTrackingId(item.trackingId);
    setStoreAddress(item.storeAddress);
    setStoreCity(item.storeCity);
    setStoreProvince(item.storeProvince);
    setCod(item.codEnabled);
    setBank(item.bankEnabled);
    setBankName(item.bankName);
    setBankAccountNumber(item.bankAccountNumber);
    setBankAccountHolder(item.bankAccountHolder);
    setBankDiscount(String(item.bankDiscount || 150));
    setFreeShipMin(String(item.freeShipMin));
    setDefaultShip(String(item.defaultShip));
    setLeopard(item.leopard);
    setTcs(item.tcs);
    setTaxOn(item.taxOn);
    setTaxRate(String(item.taxRate));
    setSmtpHost(item.smtpHost);
    setSmtpPort(item.smtpPort);
    setFromEmail(item.fromEmail);
    setSmsSender(item.smsSender);
    setSmsProvider(item.smsProvider);
    setFacebook(item.facebook);
    setInstagram(item.instagram);
    setTiktok(item.tiktok);
    setMetaTitle(item.metaTitle);
    setMetaDesc(item.metaDesc);
  }

  function save(section: string) {
    setToast(`${section} saved`);
    window.setTimeout(() => setToast(""), 2200);
  }

  async function persist(section: string, payload: Partial<StoreSettings>) {
    try {
      const { item } = await updateStoreSettings(payload);
      applySettings(item);
      save(section);
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not save settings");
      window.setTimeout(() => setToast(""), 2200);
    }
  }

  useEffect(() => {
    fetchStoreSettings()
      .then(({ item }) => applySettings(item))
      .catch(() => undefined);
  }, []);

  function readFile(file: File | undefined, setter: (v: string) => void) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div>
        <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
          Settings
        </h1>
        <p className="mt-2 text-[13px] text-fb-mute">
          <Link href="/" className="hover:text-fb-ink">
            Dashboard
          </Link>
          <span className="mx-1.5">›</span>
          <Link href="/settings" className="hover:text-fb-ink">
            Settings
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-fb-ink">
            {settingTabs.find((item) => item.id === tab)?.label}
          </span>
        </p>
      </div>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-fb-line">
        {settingTabs.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`shrink-0 border-b-2 px-3 py-2.5 text-[13px] font-medium ${
              tab === item.id
                ? "border-fb-pink text-fb-pink"
                : "border-transparent text-fb-mute hover:text-fb-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {tab === "general" ? (
        <div className="mt-5 grid gap-4 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <Card title="General information">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Site name">
                  <input className={inputClass()} value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                </Field>
                <Field label="Site tagline">
                  <input className={inputClass()} value={tagline} onChange={(e) => setTagline(e.target.value)} />
                </Field>
                <Field label="Email address">
                  <input type="email" className={inputClass()} value={email} onChange={(e) => setEmail(e.target.value)} />
                </Field>
                <Field label="Phone number">
                  <input className={inputClass()} value={phone} onChange={(e) => setPhone(e.target.value)} />
                </Field>
                <Field label="Default currency">
                  <select className={inputClass()} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    <option>PKR</option>
                    <option>USD</option>
                  </select>
                </Field>
                <Field label="Timezone">
                  <select className={inputClass()} value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                    <option>Asia/Karachi</option>
                    <option>Asia/Dubai</option>
                  </select>
                </Field>
                <Field label="Date format">
                  <select className={inputClass()} value={dateFormat} onChange={(e) => setDateFormat(e.target.value)}>
                    <option>DD MMM YYYY</option>
                    <option>YYYY-MM-DD</option>
                    <option>DD/MM/YYYY</option>
                  </select>
                </Field>
                <Field label="Time format">
                  <select className={inputClass()} value={timeFormat} onChange={(e) => setTimeFormat(e.target.value)}>
                    <option>12-hour</option>
                    <option>24-hour</option>
                  </select>
                </Field>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-dashed border-[#d1d5db] p-4">
                  <p className="text-[13px] font-semibold text-fb-ink">Logo</p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="relative h-14 w-14 overflow-hidden rounded-full bg-fb-pink-wash">
                      {logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={logo} alt="Logo" className="h-full w-full object-cover" />
                      ) : (
                        <Image src="/logo.png" alt="Logo" fill className="object-cover" sizes="56px" />
                      )}
                    </span>
                    <label className="admin-btn h-9 cursor-pointer">
                      Change
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => readFile(e.target.files?.[0], setLogo)} />
                    </label>
                  </div>
                  <p className="mt-2 text-[11px] text-fb-mute">PNG, JPG, SVG · Max 2MB</p>
                </div>
                <div className="rounded-lg border border-dashed border-[#d1d5db] p-4">
                  <p className="text-[13px] font-semibold text-fb-ink">Favicon</p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg bg-[#f3f4f6]">
                      {favicon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={favicon} alt="Favicon" className="h-full w-full object-cover" />
                      ) : (
                        <Image src="/femalebazaar-favicon.png" alt="Favicon" fill className="object-cover" sizes="56px" />
                      )}
                    </span>
                    <label className="admin-btn h-9 cursor-pointer">
                      Change
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => readFile(e.target.files?.[0], setFavicon)} />
                    </label>
                  </div>
                  <p className="mt-2 text-[11px] text-fb-mute">PNG, ICO · 32×32 or 64×64</p>
                </div>
              </div>
              <div className="flex justify-end">
                <SaveButton
                  onClick={() =>
                    void persist("General settings", {
                      siteName,
                      tagline,
                      email,
                      phone,
                      currency,
                      timezone,
                      dateFormat,
                      timeFormat,
                      logoUrl: logo || "",
                      faviconUrl: favicon || "",
                    })
                  }
                />
              </div>
            </Card>
          </div>

          <Card title="Website status">
            <Toggle
              checked={live}
              onChange={setLive}
              label="Website status"
              hint={live ? "Live" : "Offline"}
            />
            <Toggle
              checked={maintenance}
              onChange={setMaintenance}
              label="Maintenance mode"
              hint={maintenance ? "Active" : "Inactive"}
            />
            <Field label="Maintenance message">
              <textarea
                value={maintenanceMsg}
                maxLength={200}
                onChange={(e) => setMaintenanceMsg(e.target.value)}
                className="h-24 w-full rounded-lg border border-fb-line p-2 text-[13px] outline-none focus:border-fb-pink"
              />
              <p className="mt-1 text-[11px] text-fb-mute">{maintenanceMsg.length}/200</p>
            </Field>
            <SaveButton
              onClick={() =>
                void persist("Website status", {
                  live,
                  maintenance,
                  maintenanceMsg,
                })
              }
            />
          </Card>

          <Card title="Admin information">
            <div className="mb-4 flex items-center gap-3">
              {adminPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={adminPhoto} alt="Admin" className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e5e7eb] text-lg font-bold text-[#4b5563]">
                  A
                </span>
              )}
              <label className="admin-btn h-9 cursor-pointer">
                Change image
                <input type="file" accept="image/*" className="hidden" onChange={(e) => readFile(e.target.files?.[0], setAdminPhoto)} />
              </label>
            </div>
            <div className="space-y-3">
              <Field label="Admin name">
                <input className={inputClass()} value={adminName} onChange={(e) => setAdminName(e.target.value)} />
              </Field>
              <Field label="Admin email">
                <input type="email" className={inputClass()} value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
              </Field>
              <Field label="Admin phone">
                <input className={inputClass()} value={adminPhone} onChange={(e) => setAdminPhone(e.target.value)} />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                void persist("Admin information", {
                  adminName,
                  adminEmail,
                  adminPhone,
                })
              }
            />
          </Card>

          <Card title="Other settings">
            <Toggle checked={allowRegister} onChange={setAllowRegister} label="Allow user registration" />
            <Toggle checked={emailVerify} onChange={setEmailVerify} label="Email verification" />
            <Toggle checked={guestCheckout} onChange={setGuestCheckout} label="Guest checkout" />
            <Toggle checked={productReviews} onChange={setProductReviews} label="Product reviews" />
            <Toggle checked={inventory} onChange={setInventory} label="Inventory management" />
            <Toggle checked={lowStock} onChange={setLowStock} label="Low stock alert" />
            <SaveButton
              onClick={() =>
                void persist("Other settings", {
                  allowRegister,
                  emailVerify,
                  guestCheckout,
                  productReviews,
                  inventory,
                  lowStock,
                })
              }
            />
          </Card>

          <div className="space-y-4">
            <Card title="Site footer text">
              <textarea
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                className="h-24 w-full rounded-lg border border-fb-line p-2 text-[13px] outline-none focus:border-fb-pink"
              />
              <SaveButton onClick={() => void persist("Footer text", { footer })} />
            </Card>
            <Card title="Google Analytics">
              <Field label="Tracking ID">
                <input
                  className={inputClass()}
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                />
              </Field>
              <SaveButton onClick={() => void persist("Analytics", { trackingId })} />
            </Card>
          </div>
        </div>
      ) : null}

      {tab === "store" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="Store settings">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Store address">
                <input className={inputClass()} value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} />
              </Field>
              <Field label="City">
                <input className={inputClass()} value={storeCity} onChange={(e) => setStoreCity(e.target.value)} />
              </Field>
              <Field label="Province">
                <select className={inputClass()} value={storeProvince} onChange={(e) => setStoreProvince(e.target.value)}>
                  <option>Punjab</option>
                  <option>Sindh</option>
                  <option>Khyber Pakhtunkhwa</option>
                  <option>Balochistan</option>
                  <option>Islamabad Capital Territory</option>
                </select>
              </Field>
              <Field label="Country">
                <input className={inputClass("bg-[#f9fafb] text-fb-mute")} value="Pakistan" readOnly />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                void persist("Store settings", {
                  storeAddress,
                  storeCity,
                  storeProvince,
                  storeCountry: "Pakistan",
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "payment" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="Payment methods">
            <Toggle checked={cod} onChange={setCod} label="Cash on Delivery" hint="Customers pay when order arrives" />
            <Toggle
              checked={bank}
              onChange={setBank}
              label="Bank Transfer"
              hint="Customers get PKR 150 off and upload a payment screenshot"
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Bank name">
                <input className={inputClass()} value={bankName} onChange={(e) => setBankName(e.target.value)} />
              </Field>
              <Field label="Account holder name">
                <input className={inputClass()} value={bankAccountHolder} onChange={(e) => setBankAccountHolder(e.target.value)} />
              </Field>
              <Field label="Account number">
                <input className={inputClass()} value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} />
              </Field>
              <Field label="Bank transfer discount (PKR)">
                <input className={inputClass()} value={bankDiscount} onChange={(e) => setBankDiscount(e.target.value)} />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                void persist("Payment methods", {
                  codEnabled: cod,
                  bankEnabled: bank,
                  bankName,
                  bankAccountNumber,
                  bankAccountHolder,
                  bankDiscount: Number(bankDiscount) || 0,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "shipping" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="Shipping settings">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Default shipping (PKR)">
                <input className={inputClass()} value={defaultShip} onChange={(e) => setDefaultShip(e.target.value)} />
              </Field>
              <Field label="Free shipping over (PKR)">
                <input className={inputClass()} value={freeShipMin} onChange={(e) => setFreeShipMin(e.target.value)} />
              </Field>
            </div>
            <div className="mt-3">
              <Toggle checked={leopard} onChange={setLeopard} label="Leopard Courier" />
              <Toggle checked={tcs} onChange={setTcs} label="TCS" />
            </div>
            <SaveButton
              onClick={() =>
                void persist("Shipping settings", {
                  defaultShip: Number(defaultShip) || 0,
                  freeShipMin: Number(freeShipMin) || 0,
                  leopard,
                  tcs,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "tax" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="Tax settings">
            <Toggle checked={taxOn} onChange={setTaxOn} label="Enable tax" />
            <Field label="Tax rate (%)">
              <input className={inputClass()} value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </Field>
            <p className="mt-2 text-[12px] text-fb-mute">Country is always Pakistan.</p>
            <SaveButton
              onClick={() =>
                void persist("Tax settings", {
                  taxOn,
                  taxRate: Number(taxRate) || 0,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "email" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="Email settings">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="From email">
                <input className={inputClass()} value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} />
              </Field>
              <Field label="SMTP host">
                <input className={inputClass()} value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} placeholder="smtp.example.com" />
              </Field>
              <Field label="SMTP port">
                <input className={inputClass()} value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} />
              </Field>
            </div>
            <p className="mt-2 text-[12px] text-fb-mute">
              SMTP password stays on the server env. For Gmail use smtp.gmail.com and port 465.
            </p>
            <SaveButton
              onClick={() =>
                void persist("Email settings", {
                  fromEmail,
                  smtpHost,
                  smtpPort,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "sms" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="SMS settings">
            <Field label="Provider">
              <select className={inputClass()} value={smsProvider} onChange={(e) => setSmsProvider(e.target.value)}>
                <option>None</option>
                <option>Twilio</option>
                <option>Local gateway</option>
              </select>
            </Field>
            <div className="mt-3">
              <Field label="Sender ID">
                <input className={inputClass()} value={smsSender} onChange={(e) => setSmsSender(e.target.value)} />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                void persist("SMS settings", {
                  smsProvider,
                  smsSender,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "social" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="Social media">
            <div className="space-y-3">
              <Field label="Facebook URL">
                <input className={inputClass()} value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://" />
              </Field>
              <Field label="Instagram URL">
                <input className={inputClass()} value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://" />
              </Field>
              <Field label="TikTok URL">
                <input className={inputClass()} value={tiktok} onChange={(e) => setTiktok(e.target.value)} placeholder="https://" />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                void persist("Social media", {
                  facebook,
                  instagram,
                  tiktok,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {tab === "seo" ? (
        <div className="mt-5 max-w-3xl">
          <Card title="SEO settings">
            <Field label="Meta title">
              <input className={inputClass()} value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
            </Field>
            <div className="mt-3">
              <Field label="Meta description">
                <textarea
                  value={metaDesc}
                  onChange={(e) => setMetaDesc(e.target.value)}
                  className="h-24 w-full rounded-lg border border-fb-line p-2 text-[13px] outline-none focus:border-fb-pink"
                />
              </Field>
            </div>
            <SaveButton
              onClick={() =>
                void persist("SEO settings", {
                  metaTitle,
                  metaDesc,
                })
              }
            />
          </Card>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fb-ink px-4 py-2 text-[13px] font-medium text-white">
          {toast}
        </div>
      ) : null}
    </main>
  );
}
