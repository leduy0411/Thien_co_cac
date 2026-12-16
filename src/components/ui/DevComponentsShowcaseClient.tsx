'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  Accordion,
  Badge,
  BottomSheet,
  Button,
  Card,
  DatePicker,
  InkDivider,
  Input,
  Modal,
  RevealSection,
  Seal,
  SectionHeader,
  Select,
  Skeleton,
  Tabs,
  Toast,
  Tooltip,
} from '@/components/ui';

export function DevComponentsShowcaseClient() {
  const [activeTab, setActiveTab] = useState('tu-vi');
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-6 py-12 space-y-16">
      <SectionHeader
        eyebrow="Nội bộ phát triển · Bộ thành phần Dạ Tiên Giới"
        title="Thư Viện Thành Phần Giao Diện"
        description="Trang đối chiếu biến thể và trạng thái của toàn bộ component chuẩn hóa trong src/components/ui/."
        hanWatermark="閣"
        headingAs="h1"
      />

      {/* 1. Button */}
      <section className="space-y-6">
        <h2 className="type-h2 font-bold text-moon">1. Nút Bấm (Button)</h2>
        <Card>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" size="sm">Nút chính S</Button>
              <Button variant="primary" size="md">Nút chính M</Button>
              <Button variant="primary" size="lg">Nút chính L</Button>
              <Button variant="primary" disabled>Vô hiệu</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="secondary" size="sm">Nút phụ S</Button>
              <Button variant="secondary" size="md">Nút phụ M</Button>
              <Button variant="secondary" size="lg">Nút phụ L</Button>
              <Button variant="secondary" disabled>Vô hiệu</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="ghost" size="sm">Nút mờ S</Button>
              <Button variant="ghost" size="md">Nút mờ M</Button>
              <Button variant="ghost" size="lg">Nút mờ L</Button>
              <Button variant="ghost" disabled>Vô hiệu</Button>
            </div>
          </div>
        </Card>
      </section>

      <InkDivider />

      {/* 2. Card 4 biến thể */}
      <section className="space-y-6">
        <h2 className="type-h2 font-bold text-moon">2. Thẻ (Card — 4 Biến Thể)</h2>
        <div className="space-y-8">
          <Card variant="scroll" eyebrow="Biến thể Cuộn Trục" title="Biểu Ngữ Khu Vực Ngắn Rộng" subtitle="Dùng cuon-truc.webp với 2 trục gỗ, không kéo dọc méo ảnh." />
          <Card variant="jade-plaque" eyebrow="Biến thể Ngọc Bài" title="Phong Lôi Ích (風雷益)" summary="Quẻ số 42 · Hào động: 1, 3" />
          <Card variant="default" interactive>
            <div className="relative space-y-2 pr-24">
              <div className="flex flex-wrap gap-2">
                <Badge tone="jade">Ngọc Lam</Badge>
                <Badge tone="gold">Kim Quang</Badge>
                <Badge tone="cinnabar">Chu Sa</Badge>
                <Badge>Mặc Định</Badge>
              </div>
              <h3 className="type-h3 font-bold text-moon">Thẻ Mặc Định (--surface, viền hairline 1px)</h3>
              <p className="type-small text-text-muted">Ấn triện luôn gắn trực tiếp vào góc thẻ, chữ dùng --cinnabar-text, không cắt chữ.</p>
              <Seal label="THIÊN CƠ" subLabel="ẤN GIÁM" attach="top-right" />
            </div>
          </Card>
          <Card variant="paper" inkCornerFrame ariaLabel="Ví dụ khung đọc giấy sáng">
            <div className="reading-measure space-y-2">
              <h3 className="font-heading text-2xl font-bold text-[#1c1b22]">Biến Thể Giấy Sáng Yên Tĩnh</h3>
              <p className="type-body text-[#1c1b22]">
                Nền giấy ngà cổ (giay-sang.webp) phủ lớp dịu vết ố, chữ mực tối #1C1B22 đạt tương phản trên 12:1, không có hạt bay hay chuyển động nền để đọc luận giải dài thật dễ chịu.
              </p>
            </div>
          </Card>
        </div>
      </section>

      <InkDivider />

      {/* 3. Form Controls, Tabs, Accordion, Tooltip, Modal, BottomSheet, Skeleton, Toast */}
      <section className="space-y-6">
        <h2 className="type-h2 font-bold text-moon">3. Biểu Mẫu &amp; Tương Tác</h2>
        <Card className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Họ tên hoặc câu hỏi" placeholder="Nhập nội dung tra cứu..." />
            <DatePicker label="Ngày sinh" defaultValue="2000-02-05" />
            <Select label="Canh giờ sinh" defaultValue="10">
              <option value="0">Giờ Tý (00:00–00:59)</option>
              <option value="10">Giờ Tỵ (09:00–10:59)</option>
              <option value="12">Giờ Ngọ (11:00–12:59)</option>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Tabs
              ariaLabel="Chuyển mục ví dụ"
              activeId={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'tu-vi', label: 'Tử Vi', icon: <Sparkles className="w-3.5 h-3.5 text-jade" aria-hidden="true" /> },
                { id: 'bat-tu', label: 'Bát Tự' },
                { id: 'gieo-que', label: 'Gieo Quẻ' },
              ]}
            />
            <Tooltip label="Giải thích ngắn gọn khi rê chuột hoặc focus">
              <Button variant="secondary" size="sm">Rê chuột xem chú giải</Button>
            </Tooltip>
          </div>

          <Accordion
            defaultOpenId="a1"
            items={[
              { id: 'a1', title: 'Quy tắc Chu Hy chọn lời giải khi có nhiều hào động', content: 'Hào động được xác định rõ theo số lượng hào biến từ 0 đến 6 hào.' },
              { id: 'a2', title: 'Quy ước Giờ Dạ Tý (23:00–23:59)', content: 'Hỗ trợ chuyển đổi trực tiếp giữa trường phái đổi ngày lúc 23:00 hoặc giữ ngày cũ tới 24:00.' },
            ]}
          />

          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Mở Modal</Button>
            <Button variant="secondary" onClick={() => setSheetOpen(true)}>Mở BottomSheet</Button>
            <Button variant="secondary" onClick={() => setToastOpen(true)}>Hiện Toast</Button>
          </div>

          <div className="space-y-2 max-w-md">
            <p className="tcc-label">Khung tải chờ (Skeleton)</p>
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </Card>
      </section>

      <RevealSection>
        <Card>
          <p className="type-small text-text-muted">
            Khối RevealSection: tự hiện dần khi cuộn tới, chỉ kích hoạt một lần và không bao giờ kẹt ở trạng thái ẩn.
          </p>
        </Card>
      </RevealSection>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Hộp Thoại Chuẩn">
        <p>Hộp thoại hỗ trợ đóng bằng phím Esc hoặc bấm ra ngoài vùng nội dung.</p>
      </Modal>
      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Bảng Chi Tiết Di Động">
        <p className="type-small text-text-muted">Trượt mở từ đáy màn hình, chừa vùng an toàn dưới cùng cho thiết bị di động.</p>
      </BottomSheet>
      <Toast open={toastOpen} message="Đã sao chép liên kết chia sẻ." onClose={() => setToastOpen(false)} />
    </div>
  );
}
