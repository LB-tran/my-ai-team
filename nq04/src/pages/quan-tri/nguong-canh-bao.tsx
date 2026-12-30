/* Ngưỡng cảnh báo (ARCHITECTURE.md mục 21.5). Tỷ trọng nhập phần trăm; máy chủ giữ 0,1 đến 1. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { laNguoiKhacSua, LoiQuanTri } from '@/components/quan-tri/chung';
import { loiTheoO } from '@/components/viec/loi-ghi';
import { BieuNguongCanhBao, HopXacNhan, Nut, ThongBao, TieuDeTrang } from '@/components/ui';
import type { NguongCanhBao } from '@/core/canh-bao';
import { GIOI_HAN_NGUONG, kiemNguong } from '@/core/danh-muc';
import type { NguongQuanTri } from '@/core/kieu-quan-tri';
import { hienSo } from '@/core/so';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const KHOA = ['quan-tri', 'nguong'];

interface O {
  ma: string;
  nhan: string;
  giaiThich: string;
  gioiHan: { tu: number; den: number };
  doc: (n: NguongCanhBao) => number;
}

const { cao, tangGiam } = GIOI_HAN_NGUONG;
/** `ma` trùng đường dẫn lỗi của máy chủ. */
const CAC_O: O[] = [
  { ma: 'cao.boiSo', nhan: 'Gấp bao nhiêu lần mức giữa', giaiThich: 'Số của đơn vị gấp từ chừng này lần mức giữa của các đơn vị cùng loại trở lên thì bị đánh dấu cao bất thường.', gioiHan: cao.boiSo, doc: (n) => n.cao.boiSo },
  { ma: 'cao.tyTrong', nhan: 'Chiếm bao nhiêu phần trăm tổng', giaiThich: 'Số của đơn vị chiếm từ chừng này phần trăm tổng của các đơn vị cùng loại thì bị đánh dấu cao bất thường.', gioiHan: { tu: cao.tyTrong.tu * 100, den: cao.tyTrong.den * 100 }, doc: (n) => Math.round(n.cao.tyTrong * 100) },
  { ma: 'cao.soDonViToiThieu', nhan: 'Ít nhất bao nhiêu đơn vị có số liệu', giaiThich: 'Có ít đơn vị có số liệu hơn mức này thì chưa xét cao bất thường.', gioiHan: cao.soDonViToiThieu, doc: (n) => n.cao.soDonViToiThieu },
  { ma: 'cao.giaTriToiThieu', nhan: 'Số từ bao nhiêu trở lên mới xét', giaiThich: 'Số nhỏ hơn mức này không bị đánh dấu cao bất thường. Ô tiền tính bằng triệu đồng.', gioiHan: cao.giaTriToiThieu, doc: (n) => n.cao.giaTriToiThieu },
  { ma: 'tangGiam.boiSo', nhan: 'Tăng giảm gấp bao nhiêu lần so với quý trước', giaiThich: 'Số quý này gấp từ chừng này lần số quý trước trở lên, hoặc giảm còn từ một phần chừng này trở xuống (kể cả về 0), thì bị đánh dấu. Quý trước bằng 0 thì không xét.', gioiHan: tangGiam.boiSo, doc: (n) => n.tangGiam.boiSo },
  { ma: 'tangGiam.giaTriToiThieu', nhan: 'Số từ bao nhiêu trở lên mới xét tăng giảm', giaiThich: 'Cả hai quý đều nhỏ hơn mức này thì không xét tăng giảm. Ô tiền tính bằng triệu đồng.', gioiHan: tangGiam.giaTriToiThieu, doc: (n) => n.tangGiam.giaTriToiThieu },
];

const sangChu = (n: NguongCanhBao): Record<string, string> => Object.fromEntries(CAC_O.map((o) => [o.ma, String(o.doc(n))]));

export function NguongCanhBaoPage() {
  useTrang('Ngưỡng cảnh báo');
  const q = useQuery({
    queryKey: KHOA,
    queryFn: ({ signal }) => api.get<NguongQuanTri>('/quan-tri/nguong', { signal }),
  });
  return (
    <>
      <TieuDeTrang tieu="Ngưỡng cảnh báo" />
      <ThanhQuanTri />
      <TaiDuLieu q={q}>{(d) => <Bieu d={d} />}</TaiDuLieu>
    </>
  );
}

function Bieu({ d }: { d: NguongQuanTri }) {
  const queryClient = useQueryClient();
  // null: chưa sửa, hiện theo máy chủ.
  const [go, setGo] = useState<Record<string, string> | null>(null);
  const [loi, setLoi] = useState<Record<string, string>>({});
  const [hoi, setHoi] = useState(false);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const ghi = useGui();
  const oXong = useGiuTieuDiem<HTMLDivElement>(thongBao);
  const chu = go ?? sangChu(d.nguong);

  function guiLen(lenh: () => Promise<NguongQuanTri>, cau: string) {
    setThongBao(null);
    void ghi
      .chay(async () => {
        try {
          const moi = await lenh();
          queryClient.setQueryData(KHOA, moi);
          setGo(null);
          setLoi({});
          setThongBao(cau);
          void queryClient.invalidateQueries();
        } catch (e) {
          setLoi(loiTheoO(e));
          if (laNguoiKhacSua(e)) {
            setGo(null);
            await queryClient.invalidateQueries({ queryKey: KHOA });
          }
          throw e;
        }
      })
      .finally(() => setHoi(false));
  }

  function luu() {
    ghi.xoaLoi();
    setThongBao(null);
    const so = (ma: string) => (/^\s*\d{1,6}\s*$/.test(chu[ma] ?? '') ? Number(chu[ma]) : Number.NaN);
    const kq = kiemNguong({
      cao: {
        boiSo: so('cao.boiSo'),
        tyTrong: so('cao.tyTrong') / 100,
        soDonViToiThieu: so('cao.soDonViToiThieu'),
        giaTriToiThieu: so('cao.giaTriToiThieu'),
      },
      tangGiam: { boiSo: so('tangGiam.boiSo'), giaTriToiThieu: so('tangGiam.giaTriToiThieu') },
    });
    setLoi(Object.fromEntries(kq.loi.map((l) => [l.path, l.message])));
    const nguong = kq.giaTri;
    if (nguong) guiLen(() => api.put<NguongQuanTri>('/quan-tri/nguong', { dangCo: d.nguong, nguong }), 'Đã lưu ngưỡng cảnh báo.');
  }

  return (
    <div className="chong-khoi">
      <BieuNguongCanhBao
        nguong={CAC_O.map((o) => ({
          ma: o.ma,
          nhom: o.ma.startsWith('cao.') ? 'Số cao bất thường' : 'Tăng giảm so với quý trước',
          nhan: o.nhan,
          giaiThich: o.giaiThich,
          khoang: `${hienSo(o.gioiHan.tu)} đến ${hienSo(o.gioiHan.den)}`,
          macDinh: hienSo(o.doc(d.macDinh)),
          gia: chu[o.ma] ?? '',
          loi: loi[o.ma],
        }))}
        onDoi={(ma, gia) => {
          setGo({ ...chu, [ma]: gia });
          setThongBao(null);
        }}
        onVeMacDinh={() => setHoi(true)}
        nutLuu={
          <Nut bien="chinh" dangXuLy={ghi.dangGui} onClick={luu}>
            Lưu ngưỡng
          </Nut>
        }
      />
      {thongBao && (
        <div ref={oXong} tabIndex={-1}>
          <ThongBao loai="dat">{thongBao}</ThongBao>
        </div>
      )}
      <LoiQuanTri loi={ghi.loi} />
      <HopXacNhan
        mo={hoi}
        tieu="Đưa cả sáu ngưỡng về mặc định?"
        nhanNutNguyHiem="Về mặc định"
        bienXacNhan="chinh"
        dangXuLy={ghi.dangGui}
        onHuy={() => setHoi(false)}
        onXacNhan={() =>
          guiLen(() => api.post<NguongQuanTri>('/quan-tri/nguong/mac-dinh', { dangCo: d.nguong }), 'Đã đưa về ngưỡng mặc định.')
        }
      >
        Cảnh báo tính lại theo ngưỡng mới mỗi lần mở trang.
      </HopXacNhan>
    </div>
  );
}
