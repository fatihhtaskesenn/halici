import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gizlilik ve İletişim Bilgilendirmesi",
  alternates: { canonical: "/gizlilik" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 lg:px-8">
      <p className="eyebrow">Bilgilendirme</p>
      <h1 className="page-title mt-3">
        Gizlilik ve iletişim bilgilendirmesi
      </h1>
      <p className="mt-6 border border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
        Bu metin taslaktır ve hukuki danışmanlık yerine geçmez. Yayına almadan
        önce mağazanın gerçek veri işleme uygulamalarına göre gözden geçirilip
        tamamlanmalıdır.
      </p>
      <div className="mt-6 space-y-4 leading-7 text-stone-700">
        <h2 className="font-serif text-xl text-stone-900">Toplanan veriler</h2>
        <p>
          Bu vitrin sitesi ziyaretçilerden kayıt, form veya ödeme bilgisi
          toplamaz. Site üzerinden doğrudan sipariş alınmaz.
        </p>
        <h2 className="font-serif text-xl text-stone-900">WhatsApp ile iletişim</h2>
        <p>
          Ürün sayfalarındaki WhatsApp butonu, ürün bilgilerini içeren hazır bir
          mesajla WhatsApp&apos;ı açar. Mesaj yalnızca siz gönderdiğinizde, kendi
          cihazınızdan iletilir. Paylaştığınız telefon numarası ve mesaj
          içeriği WhatsApp&apos;ın kendi gizlilik koşullarına tabidir.
        </p>
        <h2 className="font-serif text-xl text-stone-900">İletişim</h2>
        <p>
          Gizlilikle ilgili sorularınız için mağaza iletişim bilgilerini
          kullanabilirsiniz (iletişim sayfasına bakın).
        </p>
      </div>
    </div>
  );
}
