import { useEffect, useMemo, useState } from 'react';
import { Ellipse, Group, Image as KImage, Layer, Line, Rect, Shape, Stage, Text } from 'react-konva';
import dayjs from 'dayjs';
import { TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { validityLabel } from '@/data/rules';
import {
  QR_SIGNATURE_CAPTION,
  SAMPLE_DATA,
  SOCIAL_KEYS,
  addValidity,
  bgSource,
  createDefaultDesign,
  fillVars,
  fontFamily,
  isQrSignature,
  pageSize,
} from '@/data/certDesign';
import { hasRich, layoutRich, parseRich } from '@/data/certRich';

// Gambar dari data URL / URL untuk Konva.
export function useImg(src) {
  const [img, setImg] = useState(null);
  useEffect(() => {
    if (!src) {
      setImg(null);
      return undefined;
    }
    const i = new window.Image();
    let alive = true;
    i.onload = () => alive && setImg(i);
    i.src = src;
    return () => {
      alive = false;
    };
  }, [src]);
  return img;
}

const iso = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
const signerData = (template) => {
  const s = template?.signer || {};
  return { nama_penandatangan: s.name || '', jabatan_penandatangan: s.title || '', instansi_penandatangan: s.heading || '' };
};

// Konteks data untuk sertifikat yang sudah terbit: diambil dari data
// sertifikat (peserta, kursus, kelas, penyelenggara, nilai) dan template.
export function certVars(record, template) {
  return {
    data: {
      nama_peserta: record.name,
      nipp: record.nipp,
      judul_pelatihan: record.title,
      nama_kelas: record.className || '-',
      jenis_sertifikat: record.kind || TEMPLATE_CATEGORIES[template?.category]?.certName || 'Sertifikat',
      penyelenggara: record.penyelenggara || record.issuer || record.channel?.label || '-',
      tempat: record.tempat ?? '',
      pendukung: record.pendukung || record.entityName || '-',
      nomor_sertifikat: record.number,
      durasi: record.learningHours ? `${Math.round(record.learningHours * 10) / 10} Jam Pelajaran` : '-',
      nilai: record.nilai === '' || record.nilai === undefined || record.nilai === null ? '-' : String(record.nilai),
      ...signerData(template),
      qr_seed: record.number,
    },
    issueIso: iso(record.issuedAt),
    expiryIso: record.expiresAt ? iso(record.expiresAt) : null,
    validity: template?.validity,
  };
}

// Konteks data contoh untuk pratinjau template.
export function sampleVars(template, overrides = {}) {
  const issueIso = dayjs().format('YYYY-MM-DD');
  return {
    data: {
      ...SAMPLE_DATA,
      jenis_sertifikat: TEMPLATE_CATEGORIES[template?.category]?.certName || SAMPLE_DATA.jenis_sertifikat,
      ...signerData(template),
      qr_seed: template?.id || 'contoh',
      ...overrides,
    },
    issueIso,
    expiryIso: addValidity(issueIso, template?.validity),
    validity: template?.validity,
  };
}

// Terima konteks baru ({ data, issueIso, ... }) maupun objek data biasa.
const asCtx = (d) => (d && d.data ? d : { data: d || {}, issueIso: null, expiryIso: null, validity: null });

function hash(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// QR tiruan yang konsisten untuk nomor yang sama (prototype tidak memakai library QR).
function QrCells({ size, seed, color = '#0f172a' }) {
  const n = 25;
  const cells = useMemo(() => {
    let h = hash(seed || 'qr');
    const out = [];
    for (let i = 0; i < n * n; i += 1) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      out.push(h % 3 === 0);
    }
    return out;
  }, [seed]);
  return (
    <Shape
      width={size}
      height={size}
      listening={false}
      sceneFunc={(ctx, shape) => {
        const c = size / n;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = color;
        const finder = (fx, fy) => {
          ctx.fillRect(fx * c, fy * c, 7 * c, 7 * c);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect((fx + 1) * c, (fy + 1) * c, 5 * c, 5 * c);
          ctx.fillStyle = color;
          ctx.fillRect((fx + 2) * c, (fy + 2) * c, 3 * c, 3 * c);
        };
        for (let y = 0; y < n; y += 1) {
          for (let x = 0; x < n; x += 1) {
            const inFinder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
            if (!inFinder && cells[y * n + x]) ctx.fillRect(x * c, y * c, c, c);
          }
        }
        finder(0, 0);
        finder(n - 7, 0);
        finder(0, n - 7);
        ctx.fillStrokeShape(shape);
      }}
    />
  );
}

// Gambar dengan mode muat (contain) atau penuh (cover).
function FitImage({ img, w, h, fit = 'contain' }) {
  const iw = img.width || 1;
  const ih = img.height || 1;
  if (fit === 'cover') {
    const s = Math.max(w / iw, h / ih);
    const cw = w / s;
    const ch = h / s;
    return <KImage image={img} width={w} height={h} crop={{ x: (iw - cw) / 2, y: (ih - ch) / 2, width: cw, height: ch }} listening={false} />;
  }
  if (fit === 'fill') return <KImage image={img} width={w} height={h} listening={false} />;
  const s = Math.min(w / iw, h / ih);
  return <KImage image={img} x={(w - iw * s) / 2} y={(h - ih * s) / 2} width={iw * s} height={ih * s} listening={false} />;
}

const fontStyle = (el) => [el.italic ? 'italic' : '', el.bold ? 'bold' : ''].filter(Boolean).join(' ') || 'normal';

function Placeholder({ el, label, hint = 'Klik dua kali untuk unggah' }) {
  const fs = Math.max(8, Math.min(13, el.h / 4));
  return (
    <>
      <Rect width={el.w} height={el.h} fill="rgba(224,242,254,0.6)" stroke="#7DD3FC" strokeWidth={1.5} dash={[6, 4]} listening={false} />
      <Text width={el.w} height={el.h / 2 + fs * 0.3} text={label} align="center" verticalAlign="bottom" fontSize={fs} fontStyle="bold" fill="#0284C7" fontFamily={fontFamily('sans')} listening={false} />
      <Text y={el.h / 2 + fs * 0.4} width={el.w} text={hint} align="center" fontSize={fs * 0.78} fill="#0EA5E9" fontFamily={fontFamily('sans')} listening={false} />
    </>
  );
}

function ImageBody({ el, ctx, preview }) {
  const img = useImg(el.src);
  if (img) return <FitImage img={img} w={el.w} h={el.h} fit={el.fit} />;
  // Sertifikat lama (sebelum tanda tangan QR) dan pratinjau kanal lain: gambar tanda
  // tangan, atau nama dengan huruf script bila gambarnya tidak ada.
  if (el.slot === 'signature' && el.text) {
    const text = fillVars(el.text, ctx);
    // Huruf script ± 0,45 × tinggi huruf per karakter; perkecil supaya nama panjang tetap muat.
    const size = Math.max(8, Math.min(el.h * 0.55, el.w / Math.max(1, text.length * 0.45)));
    return (
      <Text
        width={el.w}
        height={el.h}
        text={text}
        align="center"
        verticalAlign="middle"
        fontSize={size}
        fontFamily={fontFamily('script')}
        fill="#111827"
        wrap="none"
        ellipsis
        listening={false}
      />
    );
  }
  if (preview) return null;
  return <Placeholder el={el} label={el.name} />;
}

// Teks berformat (footer dari form template Versi 1).
function RichBody({ el, ctx, showTokens }) {
  const pad = el.padding || 0;
  const lh = el.lineHeight || 1.3;
  const fam = fontFamily(el.fontFamily);
  const lines = parseRich(el.html).map((l) => ({ ...l, runs: l.runs.map((r) => ({ ...r, text: showTokens ? r.text : fillVars(r.text, ctx, el.dateFormat) })) }));
  const { items, height } = layoutRich(lines, { width: Math.max(4, el.w - pad * 2), height: el.h, fontSize: el.fontSize || 16, family: fam, lineHeight: lh, align: el.align, bold: el.bold, italic: el.italic });
  const top = el.valign === 'middle' ? (el.h - height) / 2 : el.valign === 'bottom' ? el.h - height : 0;
  return items.map((t, i) => (
    <Text
      key={i}
      x={pad + t.x}
      y={top + t.y}
      text={t.text}
      fontSize={t.fs}
      fontFamily={fam}
      fontStyle={fontStyle(t)}
      textDecoration={t.underline || el.underline ? 'underline' : ''}
      fill={el.color || '#0f172a'}
      lineHeight={lh}
      wrap="none"
      listening={false}
    />
  ));
}

function TextBody({ el, ctx, showTokens }) {
  if (hasRich(el)) return <RichBody el={el} ctx={ctx} showTokens={showTokens} />;
  const raw = showTokens ? el.text ?? '' : fillVars(el.text ?? '', ctx, el.dateFormat);
  const text = el.uppercase ? raw.toUpperCase() : raw;
  const pad = el.padding || 0;
  const hasFill = el.fill && el.fill !== 'transparent';
  return (
    <>
      {hasFill && <Rect width={el.w} height={el.h} fill={el.fill} listening={false} />}
      <Text
        x={pad}
        width={Math.max(4, el.w - pad * 2)}
        height={el.h}
        text={text}
        fontSize={el.fontSize || 16}
        fontFamily={fontFamily(el.fontFamily)}
        fontStyle={fontStyle(el)}
        textDecoration={el.underline ? 'underline' : ''}
        fill={el.color || '#0f172a'}
        align={el.align || 'left'}
        verticalAlign={el.valign || 'top'}
        lineHeight={el.lineHeight || 1.3}
        letterSpacing={el.letterSpacing || 0}
        wrap="word"
        listening={false}
      />
    </>
  );
}

function SignerBody({ el, ctx, showTokens }) {
  const raw = showTokens ? el.text ?? '' : fillVars(el.text ?? '', ctx, el.dateFormat);
  const [name, ...rest] = raw.split('\n');
  const fs = el.fontSize || 14;
  const lh = 1.3;
  const restText = rest.join('\n');
  const restLines = restText ? rest.length : 0;
  const total = fs * lh * (1 + restLines) + 4;
  const top = Math.max(0, el.h - total);
  const fam = fontFamily(el.fontFamily);
  return (
    <>
      <Line points={[0, top, el.w, top]} stroke={el.color || '#1f2937'} strokeWidth={1} listening={false} />
      <Text y={top + 4} width={el.w} text={name} fontSize={fs} fontStyle="bold" fontFamily={fam} fill={el.color || '#1f2937'} align={el.align || 'center'} lineHeight={lh} listening={false} />
      {restText && (
        <Text y={top + 4 + fs * lh} width={el.w} text={restText} fontSize={fs} fontFamily={fam} fill={el.color || '#1f2937'} opacity={0.8} align={el.align || 'center'} lineHeight={lh} listening={false} />
      )}
    </>
  );
}

function SocialBody({ el, preview }) {
  const items = SOCIAL_KEYS.filter((m) => String(el.links?.[m.key] ?? '').trim());
  if (!items.length) {
    if (preview) return null;
    return (
      <>
        <Rect width={el.w} height={el.h} stroke="#CBD5E1" dash={[4, 3]} strokeWidth={1} listening={false} />
        <Text width={el.w} height={el.h} text="Social Media Links (kosong)" align="center" verticalAlign="middle" fontSize={11} fill="#94A3B8" listening={false} />
      </>
    );
  }
  const text = items.map((m) => `${m.glyph ? `${m.glyph} ` : ''}${el.links[m.key]}`).join('     ');
  return (
    <Text
      width={el.w}
      height={el.h}
      text={text}
      fontSize={el.fontSize || 11}
      fontFamily={fontFamily(el.fontFamily)}
      fill={el.color || '#475569'}
      align={el.align || 'center'}
      verticalAlign="middle"
      wrap="none"
      ellipsis
      listening={false}
    />
  );
}

function Body({ el, ctx, preview, showTokens }) {
  switch (el.type) {
    case 'text':
      return <TextBody el={el} ctx={ctx} showTokens={showTokens} />;
    case 'signer':
      return <SignerBody el={el} ctx={ctx} showTokens={showTokens} />;
    case 'logo':
    case 'image':
      return <ImageBody el={el} ctx={ctx} preview={preview} />;
    case 'qr': {
      // QR tanda tangan: keterangan kecil di bawah QR, keduanya di dalam kotak elemen.
      const cap = isQrSignature(el) ? Math.max(7, Math.min(10, el.h * 0.13)) : 0;
      const size = Math.max(8, Math.min(el.w, el.h - (cap ? cap + 3 : 0)));
      return (
        <>
          <Group x={(el.w - size) / 2} y={cap ? 0 : (el.h - size) / 2} listening={false}>
            <QrCells size={size} seed={ctx.data?.qr_seed} />
          </Group>
          {cap > 0 && <Text y={size + 3} width={el.w} text={QR_SIGNATURE_CAPTION} align="center" fontSize={cap} fontFamily={fontFamily('sans')} fill="#64748b" wrap="none" listening={false} />}
        </>
      );
    }
    case 'shape':
      if (el.shape === 'ellipse') {
        return (
          <Ellipse
            x={el.w / 2}
            y={el.h / 2}
            radiusX={el.w / 2}
            radiusY={el.h / 2}
            fill={el.fill === 'transparent' ? undefined : el.fill}
            stroke={el.strokeWidth ? el.stroke : undefined}
            strokeWidth={el.strokeWidth || 0}
            listening={false}
          />
        );
      }
      return (
        <Rect
          width={el.w}
          height={el.h}
          fill={el.fill === 'transparent' ? undefined : el.fill}
          stroke={el.strokeWidth ? el.stroke : undefined}
          strokeWidth={el.strokeWidth || 0}
          cornerRadius={el.radius || 0}
          listening={false}
        />
      );
    case 'line':
      return <Rect width={el.w} height={Math.max(0.5, el.h)} fill={el.fill || '#1f2937'} listening={false} />;
    case 'social':
      return <SocialBody el={el} preview={preview} />;
    default:
      return null;
  }
}

// Isi elemen (koordinat lokal 0..w, 0..h), dipotong sebatas kotaknya.
export function ElementBody({ el, data, preview = true, showTokens = false }) {
  return (
    <Group clipX={0} clipY={0} clipWidth={el.w} clipHeight={Math.max(el.h, 1)} listening={false}>
      <Body el={el} ctx={asCtx(data)} preview={preview} showTokens={showTokens} />
    </Group>
  );
}

// Satu elemen desain siap tampil (diputar pada titik tengahnya).
export function ElementNode({ el, data, preview = true, showTokens = false }) {
  if (el.hidden) return null;
  return (
    <Group
      x={el.x + el.w / 2}
      y={el.y + el.h / 2}
      offsetX={el.w / 2}
      offsetY={el.h / 2}
      width={el.w}
      height={el.h}
      rotation={el.rotation || 0}
      opacity={el.opacity ?? 1}
      listening={false}
    >
      <ElementBody el={el} data={data} preview={preview} showTokens={showTokens} />
    </Group>
  );
}

export function Background({ design, w, h }) {
  const img = useImg(bgSource(design, w, h));
  return (
    <>
      <Rect x={0} y={0} width={w} height={h} fill={design.bgColor || '#FFFFFF'} name="background" />
      {img && (
        <Group opacity={design.bgOpacity ?? 1} listening={false}>
          <FitImage img={img} w={w} h={h} fit={design.bgPreset ? 'fill' : design.bgFit || 'cover'} />
        </Group>
      )}
    </>
  );
}

// Sertifikat siap tampil (tanpa interaksi). Dipakai untuk kartu, pratinjau, unduh.
// Huruf web (Plus Jakarta Sans) dimuat setelah kanvas pertama kali digambar;
// kanvas digambar ulang begitu huruf siap supaya tidak tertinggal di huruf cadangan.
export function useFontsReady() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!document.fonts?.load) return undefined;
    let alive = true;
    Promise.all(["400 16px 'Plus Jakarta Sans'", "700 16px 'Plus Jakarta Sans'", "italic 400 16px 'Plus Jakarta Sans'"].map((f) => document.fonts.load(f)))
      .then(() => alive && setN((x) => x + 1))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return n;
}

export default function CertificateStage({ template, data, width = 360, stageRef }) {
  const fontsReady = useFontsReady();
  const { w, h } = pageSize(template.orientation, template.size);
  const scale = width / w;
  return (
    <Stage key={fontsReady} ref={stageRef} width={w * scale} height={h * scale} scaleX={scale} scaleY={scale} listening={false} style={{ lineHeight: 0 }}>
      <Layer listening={false}>
        <Background design={template.design} w={w} h={h} />
        {template.design.elements.map((el) => (
          <ElementNode key={el.id} el={el} data={data} preview />
        ))}
      </Layer>
    </Stage>
  );
}

// Unduh sertifikat sebagai PNG resolusi penuh.
export function downloadStage(stage, template, fileName) {
  if (!stage) return;
  const { w } = pageSize(template.orientation, template.size);
  const url = stage.toDataURL({ pixelRatio: (w / stage.width()) * 1.5 });
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName || 'sertifikat'}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export const templateFacts = (t) => [TEMPLATE_CATEGORIES[t.category]?.label, t.orientation === 'PORTRAIT' ? 'Portrait' : 'Landscape', validityLabel(t.validity)];

const CHANNEL_BG = { LMS: 'ornamen', SAP: 'gradasi', THANOS: 'guilloche', ISMA: 'bingkai', EKSTERNAL: 'gradasi', KEAHLIAN: 'bingkai' };

// Sertifikat dari kanal lain tidak punya template LMS; pratinjaunya memakai
// desain umum dengan penerbit sebagai penandatangan.
export function channelTemplate(record) {
  const issuer = record.issuer || record.channel?.label || 'Penerbit';
  const signer = { name: issuer, title: 'Lembaga penerbit', heading: issuer.toUpperCase() };
  const design = createDefaultDesign({ category: 'kehadiran', signer, bgPreset: CHANNEL_BG[record.source] || 'gradasi', legacy: true });
  // Id tetap supaya elemen tidak dipasang ulang setiap render.
  design.elements = design.elements.map((e, i) => ({ ...e, id: `ch-${record.source}-${i}` }));
  return {
    id: `channel-${record.source}`,
    orientation: 'LANDSCAPE',
    size: 'A4',
    validity: { lifetime: !record.expiresAt, value: 0, unit: 'YEAR' },
    signer,
    design,
  };
}
