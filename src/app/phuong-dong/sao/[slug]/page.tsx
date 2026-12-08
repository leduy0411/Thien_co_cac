import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllStars14,
  getPublishedStarParams,
  getStarBySlug,
} from '@/lib/east-data';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd } from '@/lib/seo';

export function generateStaticParams(): Array<{ slug: string }> {
  return getPublishedStarParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const star = getStarBySlug(slug);
  if (!star) {
    return {
      title: 'Không Tìm Thấy Chính Tinh',
      robots: { index: false },
    };
  }

  return {
    title: `Sao ${star.name} Trong Tử Vi — Tính Chất & Vai Trò Các Cung`,
    description: `${star.name} (${star.archetype}): ${star.summary}`,
    alternates: {
      canonical: `/phuong-dong/sao/${star.slug}`,
    },
    ...(star.contentStatus === 'draft'
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

const GROUP_LABELS = {
  'bac-dau': 'Chòm Bắc Đẩu',
  'nam-dau': 'Chòm Nam Đẩu',
  'trung-thien': 'Nhật Nguyệt Trung Thiên',
} as const;

export default async function SaoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const star = getStarBySlug(slug);
  if (!star) {
    notFound();
  }

  const allStars = getAllStars14();
  const sameGroupStars = allStars.filter(
    (item) => item.group === star.group && item.slug !== star.slug
  );

  const faqs = [
    {
      question: `Sao ${star.name} thuộc chòm nào và Ngũ Hành gì trong Tử Vi?`,
      answer: `${star.name} thuộc ${GROUP_LABELS[star.group]}, mang bản chất ${NGU_HANH_LABELS[star.element]} (${star.polarity === 'duong' ? 'Dương Tinh' : 'Âm Tinh'}), biểu trưng cho hình tượng "${star.archetype}".`,
    },
    {
      question: `Khi nào sao ${star.name} phát huy mạnh nhất trên lá số Tử Vi?`,
      answer: `${star.strengths} Ngoài vị trí Miếu/Vượng/Đắc địa, cần xem xét thêm các bộ phụ tinh hội chiếu như Tả – Hữu, Xương – Khúc, Khôi – Việt và ảnh hưởng của Tuần, Triệt hoặc Tứ Hóa.`,
    },
    {
      question: `Làm sao biết sao ${star.name} đóng ở cung nào trên lá số của tôi?`,
      answer: `Bạn chỉ cần nhập ngày, giờ sinh Âm hoặc Dương lịch tại công cụ Lập Lá Số Tử Vi để an đủ 12 cung Thiên Bàn và xem chính xác vị trí của ${star.name} cùng độ sáng Miếu/Vượng/Đắc/Bình/Hãm.`,
    },
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Trang chủ', path: '/' },
    { name: 'Phương Đông', path: '/phuong-dong' },
    { name: 'Tử Vi', path: '/phuong-dong/tu-vi' },
    { name: `Sao ${star.name}`, path: `/phuong-dong/sao/${star.slug}` },
  ]);
  const faqJsonLd = buildFaqPageJsonLd(faqs);

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />
      <nav aria-label="Đường dẫn" className="text-xs text-text-muted flex items-center gap-2">
        <Link href="/phuong-dong" className="hover:text-surface-text underline">
          Sảnh Phương Đông
        </Link>
        <span>/</span>
        <Link href="/phuong-dong/tu-vi" className="hover:text-surface-text underline">
          Lá Số Tử Vi
        </Link>
        <span>/</span>
        <span className="text-surface-text">Sao {star.name}</span>
      </nav>

      <AntiqueScrollCard>
        <div className="space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-metal/35 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-xs font-medium">
                  {NGU_HANH_LABELS[star.element]}
                </span>
                <span className="px-2.5 py-0.5 rounded border border-metal/50 text-xs text-metal">
                  {GROUP_LABELS[star.group]} ·{' '}
                  {star.polarity === 'duong' ? 'Dương Tinh' : 'Âm Tinh'}
                </span>
                {star.contentStatus === 'draft' ? (
                  <span className="px-2.5 py-0.5 rounded border border-accent-primary/60 text-[11px] text-accent-text">
                    Bản thảo chờ duyệt (noindex)
                  </span>
                ) : null}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-surface-text">
                Chính Tinh {star.name}
              </h1>
              <p className="text-sm text-metal font-medium">{star.archetype}</p>
            </div>

            <CinnabarSealStamp label={star.name.toUpperCase()} subLabel="CHÍNH TINH" />
          </header>

          <div className="space-y-4 text-sm sm:text-base text-surface-text leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Bản Chất &amp; Khí Tượng
              </h2>
              <p>{star.summary}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Điểm Sáng Khi Đắc Địa
              </h2>
              <p>{star.strengths}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Lưu Ý Khi Gặp Sát Tinh / Lạc Hãm
              </h2>
              <p>{star.caution}</p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-bold text-metal">
                Vai Trò Tại Các Cung
              </h2>
              <p>{star.palaceRole}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-metal/30">
            <Link
              href="/phuong-dong/tu-vi"
              className="touch-target inline-flex items-center px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary text-sm font-medium"
            >
              Lập Lá Số Tử Vi Xem Vị Trí {star.name}
            </Link>
            <p className="text-xs text-text-muted">
              Nội dung mang tính giải trí, tham khảo.
            </p>
          </div>
        </div>
      </AntiqueScrollCard>

      <section className="rounded border border-metal/40 bg-bg-elevated p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-surface-text">
          Cách Luận Giải Sao {star.name} Trong Tổng Thể Lá Số
        </h2>
        <p className="text-sm text-text-muted leading-relaxed">
          Trong Tử Vi Đẩu Số, không một chính tinh nào đứng tách rời hoàn toàn. Sức mạnh thực
          tế của sao {star.name} phụ thuộc vào bộ Tam Hợp – Xung Chiếu tại cung an sao, vị trí
          của Tuần Không, Triệt Lộ, Tứ Hóa (Lộc, Quyền, Khoa, Kỵ) và các sao cùng{' '}
          {GROUP_LABELS[star.group]} như{' '}
          {sameGroupStars.slice(0, 3).map((s, i) => (
            <span key={s.slug}>
              {i > 0 ? ', ' : ''}
              <Link href={`/phuong-dong/sao/${s.slug}`} className="text-metal underline">
                {s.name}
              </Link>
            </span>
          ))}
          . Bạn có thể lập{' '}
          <Link href="/phuong-dong/tu-vi" className="text-metal underline">
            Lá Số Tử Vi
          </Link>{' '}
          hoặc đối chiếu thêm{' '}
          <Link href="/phuong-dong/bat-tu" className="text-metal underline">
            Bát Tự Tứ Trụ
          </Link>{' '}
          để có góc nhìn đa chiều.
        </p>

        <div className="space-y-3 pt-2 border-t border-metal/25">
          <h3 className="font-heading text-lg font-bold text-metal">
            Câu Hỏi Thường Gặp Về Sao {star.name}
          </h3>
          {faqs.map((faq) => (
            <div key={faq.question} className="space-y-1">
              <h4 className="text-sm font-semibold text-surface-text">{faq.question}</h4>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded border border-metal/35 bg-bg-elevated p-4 space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-metal font-medium">
          Tra Cứu 14 Chính Tinh Tử Vi
        </p>
        <div className="flex flex-wrap gap-2">
          {allStars.map((item) => (
            <Link
              key={item.slug}
              href={`/phuong-dong/sao/${item.slug}`}
              className={`touch-target inline-flex items-center px-3 py-1.5 rounded border text-xs font-medium ${
                item.slug === star.slug
                  ? 'border-metal bg-accent-primary text-on-accent-primary'
                  : 'border-metal/35 bg-bg text-surface-text hover:border-metal'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
