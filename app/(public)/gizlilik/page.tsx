import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Gizlilik ve İletişim Bilgilendirmesi",
  alternates: { canonical: "/gizlilik" },
};

const SECTIONS = [
  {
    title: "Toplanan veriler",
    body: "Bu vitrin sitesi ziyaretçilerden üyelik kaydı, form veya ödeme bilgisi toplamaz. Site üzerinden doğrudan çevrimiçi ödeme ya da sipariş alınmaz.",
  },
  {
    title: "WhatsApp ile iletişim",
    body: "Ürün sayfalarındaki WhatsApp butonu, incelediğiniz ürünün adı, kodu, ölçüsü ve fiyat bilgisini içeren hazır bir mesajla WhatsApp uygulamasını açar. Mesaj otomatik gönderilmez; yalnızca siz kendi cihazınızdan onaylayıp gönderdiğinizde iletilir. Paylaştığınız telefon numarası ve mesaj içeriği WhatsApp'ın kendi gizlilik koşullarına tabidir.",
  },
  {
    title: "İletişim",
    body: "Gizlilik ve veri kullanımıyla ilgili sorularınız için iletişim sayfamızdaki mağaza kanalları üzerinden bize ulaşabilirsiniz.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Bilgilendirme"
        title="Gizlilik ve İletişim Bilgilendirmesi"
        description="Dijital vitrinimizin çalışma şekli ve WhatsApp iletişim akışı hakkında temel bilgilendirme."
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Gizlilik Bilgilendirmesi" },
        ]}
      />

      <div className="mx-auto max-w-4xl px-5 py-16 lg:px-8 lg:py-24">
        <Reveal className="border border-amber-400/35 bg-amber-950/35 p-5 text-sm leading-6 text-amber-200/90">
          Bu metin taslaktır ve hukuki danışmanlık yerine geçmez. Yayına almadan
          önce mağazanın gerçek veri işleme uygulamalarına göre gözden geçirilip
          tamamlanmalıdır.
        </Reveal>

        <ol className="mt-12 divide-y divide-line border-y border-line">
          {SECTIONS.map((sec, index) => (
            <li key={sec.title} className="py-8">
              <Reveal delay={index * 90} className="grid gap-4 sm:grid-cols-12">
                <span className="font-serif text-3xl text-white/20 sm:col-span-2">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="sm:col-span-10">
                  <h2 className="font-serif text-2xl text-chalk">{sec.title}</h2>
                  <p className="mt-3 leading-7 text-fog">{sec.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <Link href="/iletisim" className="btn-outline">
            İletişim sayfasına git
          </Link>
        </div>
      </div>
    </>
  );
}
