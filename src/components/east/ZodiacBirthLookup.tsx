'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { CalendarType, Gender, NguHanh } from '@/lib/engines/types';
import { formatIsoSolarDate } from '@/lib/engines/time';
import {
  parseBirthSearchParams,
  serializeBirthSearchParams,
} from '@/lib/params';
import { evaluateZodiacBirthLookup } from '@/lib/engines/zodiac-personalize';
import {
  AntiqueScrollCard,
  CinnabarSealStamp,
  NGU_HANH_LABELS,
} from '@/components/east/EastScrollPrimitives';
import { DailyAdvisoryCard } from '@/components/east/DailyAdvisoryCard';

export interface ZodiacNapAmRowProp {
  canIndex: number;
  canChi: string;
  napAmName: string;
  element: NguHanh;
  years: number[];
  trait: string;
  advice: string;
}

export interface ZodiacBirthLookupProps {
  chiIndex: number;
  slug: string;
  chiName: string;
  animalName: string;
  baseElement: NguHanh;
  fiveNapAm: readonly ZodiacNapAmRowProp[];
  children: React.ReactNode;
}

export function ZodiacBirthLookup({
  chiIndex,
  slug,
  chiName,
  animalName,
  baseElement,
  fiveNapAm,
  children,
}: ZodiacBirthLookupProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parsedUrl = useMemo(
    () => parseBirthSearchParams(searchParams),
    [searchParams]
  );

  const initialForm = useMemo(() => {
    if (parsedUrl.status === 'valid') {
      return {
        dateStr: formatIsoSolarDate(parsedUrl.birthInput.date),
        calendar: parsedUrl.birthInput.calendar ?? ('solar' as CalendarType),
        isLeapMonth: Boolean(parsedUrl.birthInput.isLeapMonth),
        gender: parsedUrl.birthInput.gender ?? ('nam' as Gender),
      };
    }
    return {
      dateStr: '2000-02-05',
      calendar: 'solar' as CalendarType,
      isLeapMonth: false,
      gender: 'nam' as Gender,
    };
  }, [parsedUrl]);

  const [dateStr, setDateStr] = useState<string>(initialForm.dateStr);
  const [calendar, setCalendar] = useState<CalendarType>(initialForm.calendar);
  const [isLeapMonth, setIsLeapMonth] = useState<boolean>(
    initialForm.isLeapMonth
  );
  const [gender, setGender] = useState<Gender>(initialForm.gender);
  const [formError, setFormError] = useState<string | null>(null);

  const personalProfile = useMemo(() => {
    if (parsedUrl.status !== 'valid') {
      return null;
    }
    try {
      return evaluateZodiacBirthLookup({
        date: parsedUrl.birthInput.date,
        calendar: parsedUrl.birthInput.calendar ?? 'solar',
        isLeapMonth: Boolean(parsedUrl.birthInput.isLeapMonth),
        gender: parsedUrl.birthInput.gender ?? 'nam',
        currentPageChiIndex: chiIndex,
      });
    } catch {
      return null;
    }
  }, [chiIndex, parsedUrl]);

  const activeQueryString = useMemo(() => {
    if (parsedUrl.status !== 'valid') {
      return '';
    }
    return serializeBirthSearchParams({
      date: parsedUrl.birthInput.date,
      calendar: parsedUrl.birthInput.calendar ?? 'solar',
      isLeapMonth: Boolean(parsedUrl.birthInput.isLeapMonth),
      time: parsedUrl.birthInput.time,
      gender: parsedUrl.birthInput.gender ?? 'nam',
      tzOffsetMinutes: 420,
    });
  }, [parsedUrl]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      setFormError('Vui lòng chọn đầy đủ ngày, tháng, năm sinh hợp lệ.');
      return;
    }
    const [year, month, day] = dateStr
      .split('-')
      .map((v) => Number.parseInt(v, 10));

    try {
      evaluateZodiacBirthLookup({
        date: { year, month, day },
        calendar,
        isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
        gender,
        currentPageChiIndex: chiIndex,
      });
      setFormError(null);

      const qs = serializeBirthSearchParams({
        date: { year, month, day },
        calendar,
        isLeapMonth: calendar === 'lunar' ? isLeapMonth : false,
        time: null,
        gender,
        tzOffsetMinutes: 420,
      });
      router.replace(`/phuong-dong/con-giap/${slug}?${qs}`, { scroll: false });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Ngày sinh chưa hợp lệ trong giai đoạn 1900–2100.'
      );
    }
  };

  const handleResetLookup = () => {
    setFormError(null);
    router.replace(`/phuong-dong/con-giap/${slug}`, { scroll: false });
  };

  const matchedNapAmCanIndex = personalProfile?.matchesCurrentPage
    ? personalProfile.yearCanIndex
    : null;

  return (
    <div className="space-y-8">
      {/* FORM TRA CỨU NGÀY SINH CÁ NHÂN HÓA ĐẦU TRANG */}
      <section
        aria-label={`Tra cứu ngày sinh cá nhân hóa tuổi ${chiName}`}
        className="rounded border border-metal/55 bg-bg-elevated p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-metal/30 pb-3.5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-metal font-medium inline-flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cá Nhân Hóa Theo Ngày Sinh · Chuẩn Lịch Âm Việt Nam</span>
            </p>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-surface-text mt-0.5">
              Tra Cứu Hồ Sơ Bản Mệnh &amp; Cung Phi Bát Trạch Của Bạn
            </h2>
          </div>

          {personalProfile ? (
            <button
              type="button"
              onClick={handleResetLookup}
              className="touch-target px-3 py-1.5 rounded border border-metal/45 bg-bg text-xs text-text-muted hover:text-surface-text cursor-pointer self-start sm:self-center"
            >
              Xóa ngày đang tra
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-wider text-metal font-medium">
                Ngày Sinh (1900–2100)
              </span>
              <input
                type="date"
                min="1900-01-01"
                max="2100-12-31"
                required
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded border border-metal/50 bg-bg text-sm text-surface-text"
              />
            </label>

            <div className="space-y-1.5">
              <span className="block text-xs uppercase tracking-wider text-metal font-medium">
                Loại Lịch
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCalendar('solar');
                    setIsLeapMonth(false);
                  }}
                  className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                    calendar === 'solar'
                      ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                      : 'border-metal/40 bg-bg text-text-muted'
                  }`}
                >
                  Dương lịch
                </button>
                <button
                  type="button"
                  onClick={() => setCalendar('lunar')}
                  className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                    calendar === 'lunar'
                      ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                      : 'border-metal/40 bg-bg text-text-muted'
                  }`}
                >
                  Âm lịch
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs uppercase tracking-wider text-metal font-medium">
                Giới Tính
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('nam')}
                  className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                    gender === 'nam'
                      ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                      : 'border-metal/40 bg-bg text-text-muted'
                  }`}
                >
                  Nam mệnh
                </button>
                <button
                  type="button"
                  onClick={() => setGender('nu')}
                  className={`touch-target px-3 py-2 rounded border text-xs sm:text-sm font-medium cursor-pointer ${
                    gender === 'nu'
                      ? 'border-metal bg-accent-secondary text-on-accent-secondary'
                      : 'border-metal/40 bg-bg text-text-muted'
                  }`}
                >
                  Nữ mệnh
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-end gap-2">
              {calendar === 'lunar' ? (
                <label className="touch-target inline-flex items-center gap-2 text-xs sm:text-sm text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isLeapMonth}
                    onChange={(e) => setIsLeapMonth(e.target.checked)}
                    className="w-4 h-4 accent-[#c0392b]"
                  />
                  <span>Tháng nhuận</span>
                </label>
              ) : null}

              <button
                type="submit"
                className="touch-target w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift cursor-pointer"
              >
                <span>Xem Hồ Sơ Của Tôi</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {formError ? (
            <p role="alert" className="text-xs text-accent-text">
              {formError}
            </p>
          ) : null}
          {parsedUrl.status === 'invalid' ? (
            <p role="alert" className="text-xs text-accent-text">
              {parsedUrl.message}
            </p>
          ) : null}
        </form>

        {/* TRƯỜNG HỢP 1: NGÀY SINH KHÁC CON GIÁP ĐANG XEM */}
        {personalProfile && !personalProfile.matchesCurrentPage ? (
          <div className="rounded border-2 border-metal bg-bg p-4 sm:p-5 space-y-3">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                Phát Hiện Con Giáp Chính Xác Theo Lịch Âm
              </p>
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-surface-text">
                Ngày sinh của bạn thuộc tuổi {personalProfile.yearCanChi} (Con Giáp{' '}
                {personalProfile.actualChiName}), không phải tuổi {chiName}
              </h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Ngày Dương lịch{' '}
                <strong className="text-surface-text">
                  {formatIsoSolarDate(personalProfile.solarDate)
                    .split('-')
                    .reverse()
                    .join('/')}
                </strong>{' '}
                tương ứng ngày Âm lịch{' '}
                <strong className="text-surface-text">
                  {personalProfile.lunarFormatted}
                </strong>{' '}
                (năm {personalProfile.yearCanChi} · Bản Mệnh{' '}
                <strong className="text-metal">{personalProfile.napAmName}</strong>).
                {personalProfile.isEarlyYearBeforeTet
                  ? ` Vì ngày sinh rơi vào trước mùng 1 Tết Âm lịch năm ${personalProfile.solarDate.year} nên tuổi con giáp tính theo năm Âm lịch ${personalProfile.lunarDay.year}.`
                  : ''}
              </p>
            </div>

            <Link
              href={`/phuong-dong/con-giap/${personalProfile.actualSlug}?${activeQueryString}`}
              className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift"
            >
              <span>
                Chuyển sang trang Tuổi {personalProfile.actualChiName} để xem chi tiết →
              </span>
            </Link>
          </div>
        ) : null}

        {/* TRƯỜNG HỢP 2: NGÀY SINH ĐÚNG CON GIÁP ĐANG XEM -> HỒ SƠ CHI TIẾT CÁ NHÂN */}
        {personalProfile && personalProfile.matchesCurrentPage ? (
          <div className="rounded border-2 border-metal bg-bg p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metal/30 pb-4">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wider text-[#b8e2cd] font-semibold inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#8fc1a9]" aria-hidden="true" />
                  <span>Hồ Sơ Chi Tiết Tuổi Của Bạn · Khớp Con Giáp {chiName}</span>
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
                  {personalProfile.gender === 'nam' ? 'Nam Mệnh' : 'Nữ Mệnh'} · Tuổi{' '}
                  {personalProfile.yearCanChi} ({personalProfile.napAmName})
                </h3>
                <p className="text-xs sm:text-sm text-text-muted">
                  Dương lịch{' '}
                  {formatIsoSolarDate(personalProfile.solarDate)
                    .split('-')
                    .reverse()
                    .join('/')}{' '}
                  · Âm lịch {personalProfile.lunarFormatted}
                  {personalProfile.isEarlyYearBeforeTet
                    ? ` (Sinh trước Tết Dương lịch ${personalProfile.solarDate.year}, tính theo năm Âm ${personalProfile.lunarDay.year})`
                    : ''}
                </p>
              </div>
              <CinnabarSealStamp
                label={personalProfile.yearCanChi.toUpperCase()}
                subLabel="BẢN MỆNH"
              />
            </div>

            {/* 4 Thẻ chỉ số cốt lõi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
              <div className="rounded border border-metal/35 bg-bg-elevated p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-metal font-medium">
                  Can Chi Năm Sinh
                </span>
                <p className="font-heading text-xl font-bold text-surface-text">
                  {personalProfile.yearCanChi}
                </p>
                <p className="text-xs text-text-muted">Tuổi con {animalName}</p>
              </div>

              <div className="rounded border border-metal/35 bg-bg-elevated p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-metal font-medium">
                  Bản Mệnh Nạp Âm
                </span>
                <p className="font-heading text-xl font-bold text-metal">
                  {personalProfile.napAmName}
                </p>
                <p className="text-xs text-text-muted">
                  {personalProfile.napAmElementLabel}
                </p>
              </div>

              <div className="rounded border border-metal/35 bg-bg-elevated p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-metal font-medium">
                  Cung Phi Bát Trạch
                </span>
                <p className="font-heading text-xl font-bold text-surface-text">
                  Cung {personalProfile.cungPhi.cungName} ({personalProfile.cungPhi.elementName})
                </p>
                <p className="text-xs text-metal font-medium">
                  {personalProfile.cungPhi.group}
                </p>
              </div>

              <div className="rounded border border-metal/35 bg-bg-elevated p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-metal font-medium">
                  Mùa Sinh Âm Lịch
                </span>
                <p className="font-heading text-lg font-bold text-surface-text">
                  {personalProfile.seasonName.split(' (')[0]}
                </p>
                <p className="text-xs text-text-muted">
                  Tháng {personalProfile.lunarDay.month} Âm lịch
                </p>
              </div>
            </div>

            {/* Luận giải riêng Nạp Âm + Mùa sinh */}
            <div className="rounded border border-metal/40 bg-bg-elevated p-4 space-y-1.5">
              <h4 className="font-heading text-lg font-bold text-metal inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Luận Giải Riêng Theo Nạp Âm &amp; Mùa Sinh</span>
              </h4>
              <p className="text-xs sm:text-sm text-surface-text leading-relaxed">
                {personalProfile.seasonAndNapAmReading}
              </p>
            </div>

            {/* Chi tiết Hướng Bát Trạch · Màu Sắc · Tuổi Hợp */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs sm:text-sm">
              <div className="rounded border border-metal/30 bg-bg-elevated p-4 space-y-1.5">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold inline-flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>4 Hướng Tốt Bát Trạch</span>
                </p>
                <ul className="space-y-1 text-surface-text">
                  <li>
                    · <strong>Sinh Khí:</strong> {personalProfile.cungPhi.goodDirections.sinhKhi}
                  </li>
                  <li>
                    · <strong>Thiên Y:</strong> {personalProfile.cungPhi.goodDirections.thienY}
                  </li>
                  <li>
                    · <strong>Diên Niên:</strong> {personalProfile.cungPhi.goodDirections.dienNien}
                  </li>
                  <li>
                    · <strong>Phục Vị:</strong> {personalProfile.cungPhi.goodDirections.phucVi}
                  </li>
                </ul>
              </div>

              <div className="rounded border border-metal/30 bg-bg-elevated p-4 space-y-1.5">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                  Tuổi Hợp Làm Ăn &amp; Kết Hôn
                </p>
                <p className="text-surface-text leading-relaxed">
                  <strong>Hợp tác làm ăn:</strong> {personalProfile.compatibleAges.business}
                </p>
                <p className="text-text-muted leading-relaxed">
                  <strong>Gia đạo, hôn nhân:</strong> {personalProfile.compatibleAges.marriage}
                </p>
              </div>

              <div className="rounded border border-metal/30 bg-bg-elevated p-4 space-y-1.5">
                <p className="text-xs uppercase tracking-wider text-metal font-semibold">
                  Sắc Màu Hợp &amp; Nên Hạn Chế
                </p>
                <p className="text-surface-text leading-relaxed">
                  <strong>Nên dùng:</strong> {personalProfile.colors.compatible}
                </p>
                <p className="text-text-muted leading-relaxed">
                  <strong>Hạn chế:</strong> {personalProfile.colors.avoid}
                </p>
              </div>
            </div>

            {/* 2 Nút chuyển nhanh sang Tử Vi & Bát Tự mang sẵn ngày sinh */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-metal/25">
              <Link
                href={`/phuong-dong/tu-vi?${activeQueryString}`}
                className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded border border-metal bg-accent-primary text-on-accent-primary font-heading text-base font-semibold antique-hover-lift"
              >
                <span>Lập Lá Số Tử Vi →</span>
              </Link>
              <Link
                href={`/phuong-dong/bat-tu?${activeQueryString}`}
                className="touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded border border-metal bg-accent-secondary text-on-accent-secondary font-heading text-base font-semibold antique-hover-lift"
              >
                <span>Xem Bát Tự Tứ Trụ →</span>
              </Link>
            </div>
          </div>
        ) : null}
      </section>

      {/* NỘI DUNG TĨNH 6 MỤC ĐẦY ĐỦ CỦA CON GIÁP (Server Component children) */}
      {children}

      {/* MỤC 6: BẢNG PHÂN BIỆT 5 NẠP ÂM NGŨ HÀNH (TỰ ĐỘNG HIGHLIGHT DÒNG KHỚP TUỔI) */}
      <AntiqueScrollCard>
        <section
          aria-label={`Bảng phân biệt 5 Nạp Âm Ngũ Hành tuổi ${chiName}`}
          className="space-y-4"
        >
          <div className="border-b border-metal/30 pb-3 space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-metal font-medium">
              Mục 6 · Ngũ Hành Nạp Âm Phân Nhánh
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-surface-text">
              Bảng Phân Biệt 5 Nạp Âm Ngũ Hành Của Tuổi {chiName}
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Cùng cầm tinh con {animalName}, nhưng mỗi Thiên Can kết hợp tạo nên một Bản Mệnh Nạp
              Âm và sắc thái vận mệnh hoàn toàn khác nhau.
            </p>
          </div>

          <div className="space-y-3">
            {fiveNapAm.map((row) => {
              const isMatched = matchedNapAmCanIndex === row.canIndex;
              return (
                <div
                  key={row.canChi}
                  className={`rounded border p-4 sm:p-5 transition-colors ${
                    isMatched
                      ? 'border-[#6fd3c1] bg-bg ring-2 ring-inset ring-[#6fd3c1]/75'
                      : 'border-metal/35 bg-bg/90'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-metal/20">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-xl font-bold text-surface-text">
                        {row.canChi}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded bg-accent-secondary text-on-accent-secondary text-xs font-semibold">
                        {row.napAmName} ({NGU_HANH_LABELS[row.element]})
                      </span>
                      {isMatched ? (
                        <span className="px-2.5 py-0.5 rounded bg-accent-primary text-on-accent-primary border border-metal text-xs font-bold">
                          Bản Mệnh Của Bạn
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs font-ritual text-metal font-semibold">
                      Năm sinh: {row.years.join(' · ')}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1.5 text-xs sm:text-sm">
                    <p className="text-surface-text leading-relaxed">{row.trait}</p>
                    <p className="text-text-muted leading-relaxed">
                      <strong className="text-metal">Lời khuyên:</strong> {row.advice}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </AntiqueScrollCard>

      {/* NÊN LÀM & KIÊNG KỴ ỨNG VỚI NGÀY HÔM NAY (cuối trang 12 Con Giáp) */}
      <DailyAdvisoryCard
        subject={{
          mode: 'tu-vi',
          yearChiIndex: chiIndex,
          menhChiIndex: chiIndex,
          menhElement:
            personalProfile?.matchesCurrentPage
              ? personalProfile.napAmElement
              : baseElement,
          subjectLabel:
            personalProfile?.matchesCurrentPage
              ? `Tuổi ${personalProfile.yearCanChi} · Bản Mệnh ${personalProfile.napAmName}`
              : `Tuổi ${chiName} (${animalName}) · Bản Khí ${NGU_HANH_LABELS[baseElement]}`,
        }}
      />
    </div>
  );
}
