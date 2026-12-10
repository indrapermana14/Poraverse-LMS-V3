// Editor template sertifikat berbasis komponen (Konva). Susunan dan perilaku
// mengikuti editor di prototype acuan (CertificateKonvaEditor.tsx), ditulis
// ulang dengan Mantine: toolbar, palet komponen siap pakai di kiri, kanvas
// (seret, ubah ukuran, putar, pilih banyak, snap, grid, margin aman, edit teks
// langsung), dan panel Properti / Layer / Halaman di kanan.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Konva from 'konva';
import { Layer, Line, Rect, Shape, Stage, Group as KGroup, Transformer } from 'react-konva';
import {
  ActionIcon,
  Box,
  Button,
  ColorInput,
  Divider,
  Group,
  Modal,
  NumberInput,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import {
  IconAdjustmentsHorizontal,
  IconAlignCenter,
  IconAlignLeft,
  IconAlignRight,
  IconArrowBackUp,
  IconArrowDown,
  IconArrowForwardUp,
  IconArrowUp,
  IconAward,
  IconBold,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
  IconBrandYoutube,
  IconBuilding,
  IconCalendar,
  IconCalendarStats,
  IconCalendarTime,
  IconCheck,
  IconChevronsDown,
  IconChevronsUp,
  IconCircle,
  IconCloudUpload,
  IconCopy,
  IconDownload,
  IconEye,
  IconEyeOff,
  IconFileText,
  IconGridDots,
  IconHash,
  IconItalic,
  IconLayoutAlignBottom,
  IconLayoutAlignCenter,
  IconLayoutAlignLeft,
  IconLayoutAlignMiddle,
  IconLayoutAlignRight,
  IconLayoutAlignTop,
  IconLock,
  IconLockOpen,
  IconMagnet,
  IconMaximize,
  IconMinus,
  IconPhoto,
  IconPlus,
  IconQrcode,
  IconRotate,
  IconRuler2,
  IconShieldCheck,
  IconSignature,
  IconSquare,
  IconStack2,
  IconTrash,
  IconTypography,
  IconUnderline,
  IconUser,
  IconWallpaper,
  IconWorld,
  IconZoomIn,
  IconZoomOut,
} from '@tabler/icons-react';
import {
  BG_PRESETS,
  DATE_FORMATS,
  DATE_TOKENS,
  FONTS,
  PALETTE,
  SIGNER_SLOTS,
  VARIABLES,
  addValidity,
  createDefaultDesign,
  fillVars,
  isQrSignature,
  fontFamily,
  formatDateFmt,
  makeBgPreset,
  newEl,
  pageSize,
  uid,
  validityText,
} from '@/data/certDesign';
import { Background, ElementBody, sampleVars, useFontsReady } from './certRender';

const BLUE = '#016DB2';
const MAX_UPLOAD = 5 * 1024 * 1024;
const NO_GUIDES = { v: [], h: [] };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const SIDES = ['middle-left', 'middle-right'];
const ALL_ANCHORS = [...CORNERS, 'top-center', 'bottom-center', ...SIDES];

// Mode terbatas (Admin Corpu Entitas dan Vendor, UAT sertifikat 1 Des 2026): hanya
// logo, penandatangan, dan footer yang boleh diubah; elemen lain mengikuti desain
// resmi Admin Corpu Pusat dan terkunci.
const EDITABLE_SLOTS = ['signer_heading', 'signer', 'signature', 'signature_image', 'footer', 'social'];
export const isEditableInRestricted = (el) => el.type === 'logo' || EDITABLE_SLOTS.includes(el.slot);

const ICONS = {
  shield: IconShieldCheck,
  photo: IconPhoto,
  award: IconAward,
  type: IconTypography,
  user: IconUser,
  hash: IconHash,
  file: IconFileText,
  building: IconBuilding,
  calendar: IconCalendar,
  calendarTime: IconCalendarTime,
  calendarStats: IconCalendarStats,
  signature: IconSignature,
  qr: IconQrcode,
  minus: IconMinus,
  world: IconWorld,
  square: IconSquare,
  circle: IconCircle,
};
const SOCIAL_ICONS = { instagram: IconBrandInstagram, twitter: IconBrandX, youtube: IconBrandYoutube, facebook: IconBrandFacebook, website: IconWorld };
const SOCIAL_FIELDS = [
  ['instagram', 'akun.instagram'],
  ['twitter', '@akun'],
  ['youtube', 'Nama kanal'],
  ['facebook', 'Nama halaman'],
  ['website', 'situs.co.id'],
];

// ---------- potongan UI kecil ----------

function TB({ label, onClick, active, disabled, danger, children, size = 32 }) {
  return (
    <Tooltip label={label} withArrow withinPortal openDelay={300}>
      <ActionIcon
        size={size}
        radius="md"
        variant={active ? 'light' : 'default'}
        color={danger ? 'red' : active ? 'pelindo' : 'gray'}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        sx={active ? { border: `1px solid ${BLUE}` } : undefined}
      >
        {children}
      </ActionIcon>
    </Tooltip>
  );
}
const Sep = () => <Divider orientation="vertical" sx={{ height: 22, alignSelf: 'center' }} />;

function Section({ title, children }) {
  return (
    <Stack spacing={8} pt="sm" sx={{ borderTop: '1px solid #EEF1F4' }}>
      <Text size="xs" weight={700} color="dimmed" sx={{ letterSpacing: 0.6, textTransform: 'uppercase' }}>
        {title}
      </Text>
      {children}
    </Stack>
  );
}

const Num = ({ label, value, onChange, min, max, step = 1, precision = 1 }) => (
  <NumberInput
    size="xs"
    label={label}
    value={Number.isFinite(value) ? +value.toFixed(precision) : 0}
    onChange={(v) => v !== undefined && onChange(v)}
    min={min}
    max={max}
    step={step}
    precision={precision}
    hideControls
  />
);

function readFile(file, onDone, onError) {
  if (!file) return;
  if (!['image/png', 'image/jpeg'].includes(file.type)) return onError('Format file harus png, jpg, atau jpeg.');
  if (file.size > MAX_UPLOAD) return onError('Ukuran file maksimal 5 MB.');
  const r = new FileReader();
  r.onload = () => onDone(String(r.result));
  r.readAsDataURL(file);
  return undefined;
}

// ======================================================================

export default function CertificateEditor({ template, onChange, onError = () => {}, onNotify = () => {}, onEditSigner, restricted = false }) {
  // Mode terbatas: elemen di luar logo/penandatangan/footer dianggap terkunci.
  const fixed = useCallback((el) => restricted && !isEditableInRestricted(el), [restricted]);
  const design = useMemo(
    () => (restricted ? { ...template.design, elements: template.design.elements.map((e) => (fixed(e) && !e.locked ? { ...e, locked: true } : e)) } : template.design),
    [template.design, restricted, fixed],
  );
  const { w: pw, h: ph } = pageSize(template.orientation, template.size);

  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [zoom, setZoom] = useState(0.6);
  const [showGrid, setShowGrid] = useState(false);
  const [snapOn, setSnapOn] = useState(true);
  const [showMargin, setShowMargin] = useState(true);
  const [previewData, setPreviewData] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [tab, setTab] = useState('props');
  const [guides, setGuides] = useState(NO_GUIDES);
  const [marquee, setMarquee] = useState(null);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [confirmReset, setConfirmReset] = useState(false);

  const designRef = useRef(design);
  designRef.current = design;
  const selRef = useRef(selectedIds);
  selRef.current = selectedIds;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const rootRef = useRef(null);
  const scrollRef = useRef(null);
  const stageRef = useRef(null);
  const trRef = useRef(null);
  const nodeRefs = useRef({});
  const refCbs = useRef({});
  const marqueeRef = useRef(null);
  const fileRef = useRef(null);
  const uploadTarget = useRef(null);
  const lastPatch = useRef({ key: '', t: 0 });
  const gestureRef = useRef(false);

  // Ukur ulang teks setelah huruf web siap (lihat useFontsReady).
  const fontsReady = useFontsReady();
  useEffect(() => {
    const st = stageRef.current;
    if (!fontsReady || !st) return;
    st.find('Text').forEach((t) => t._setTextData?.());
    st.batchDraw();
  }, [fontsReady]);

  const ctx = useMemo(() => sampleVars(template), [template]);
  const els = design.elements;
  const selectedEls = els.filter((e) => selectedIds.includes(e.id));
  const selected = selectedEls.length === 1 ? selectedEls[0] : null;
  const editingEl = editingId ? els.find((e) => e.id === editingId) : null;
  const showData = previewData || exporting;

  const find = (id) => designRef.current.elements.find((e) => e.id === id);
  const nodeRef = (id) =>
    (refCbs.current[id] =
      refCbs.current[id] ||
      ((n) => {
        if (n) nodeRefs.current[id] = n;
        else delete nodeRefs.current[id];
      }));

  // ---------- state & riwayat ----------
  const apply = useCallback(
    (next) => {
      designRef.current = next;
      onChange(next);
    },
    [onChange],
  );
  const mapEls = (fn) => ({ ...designRef.current, elements: designRef.current.elements.map(fn) });
  const pushHistory = useCallback(() => {
    const cur = designRef.current;
    setPast((p) => (p[p.length - 1] === cur ? p : [...p.slice(-49), cur]));
    setFuture([]);
  }, []);
  const beginGesture = useCallback(() => {
    if (gestureRef.current) return;
    gestureRef.current = true;
    pushHistory();
  }, [pushHistory]);
  const commit = useCallback(
    (next, record = true) => {
      if (record) pushHistory();
      apply(next);
    },
    [apply, pushHistory],
  );
  const undo = () => {
    if (!past.length) return;
    setFuture((f) => [designRef.current, ...f]);
    apply(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    setPast((p) => [...p, designRef.current]);
    apply(future[0]);
    setFuture((f) => f.slice(1));
  };
  // Perubahan beruntun pada isian yang sama (mis. mengetik angka) = satu langkah undo.
  const patchMany = useCallback(
    (ids, fn, coalesceKey) => {
      const t = Date.now();
      const key = coalesceKey ? `${ids.join(',')}:${coalesceKey}` : '';
      const record = !(key && lastPatch.current.key === key && t - lastPatch.current.t < 700);
      lastPatch.current = { key, t };
      const d = designRef.current;
      commit({ ...d, elements: d.elements.map((e) => (ids.includes(e.id) ? { ...e, ...fn(e) } : e)) }, record);
    },
    [commit],
  );
  const patch = useCallback((id, partial, key) => patchMany([id], () => partial, key), [patchMany]);

  useEffect(() => {
    setSelectedIds((ids) => {
      const next = ids.filter((id) => design.elements.some((e) => e.id === id));
      return next.length === ids.length ? ids : next;
    });
  }, [design.elements]);

  // ---------- zoom ----------
  const fit = useCallback(() => {
    const box = scrollRef.current;
    if (!box) return;
    setZoom(clamp(Math.min((box.clientWidth - 48) / pw, (box.clientHeight - 48) / ph), 0.2, 1.5));
  }, [pw, ph]);
  useEffect(() => {
    fit();
  }, [fit]);

  // ---------- operasi elemen ----------
  const addElement = (item) => {
    const base = item.make(pw, ph);
    if (base.slot) {
      const exist = designRef.current.elements.find((e) => e.slot === base.slot);
      if (exist) {
        setSelectedIds([exist.id]);
        setTab('props');
        onNotify(`"${exist.name}" sudah ada di kanvas, dipilih untuk diedit.`);
        return;
      }
    }
    const el = newEl(base);
    commit({ ...designRef.current, elements: [...designRef.current.elements, el] });
    setSelectedIds([el.id]);
    setTab('props');
  };
  const removeEls = (all) => {
    // Tanda tangan QR wajib ada di setiap template, jadi tidak ikut terhapus.
    if (all.some((id) => isQrSignature(find(id)))) onNotify('Tanda Tangan QR wajib ada di sertifikat, jadi tidak bisa dihapus.');
    const ids = all.filter((id) => !fixed(find(id) || {}) && !isQrSignature(find(id)));
    if (!ids.length) return;
    commit({ ...designRef.current, elements: designRef.current.elements.filter((e) => !ids.includes(e.id)) });
    setSelectedIds((s) => s.filter((id) => !ids.includes(id)));
  };
  const duplicateEls = (ids) => {
    if (restricted) return;
    const copies = designRef.current.elements
      .filter((e) => ids.includes(e.id) && !isQrSignature(e))
      .map((src) => ({ ...src, id: uid(), slot: undefined, name: `${src.name} (Salinan)`, x: src.x + 20, y: src.y + 20, locked: false }));
    if (!copies.length) return;
    commit({ ...designRef.current, elements: [...designRef.current.elements, ...copies] });
    setSelectedIds(copies.map((c) => c.id));
  };
  const reorder = (id, mode) => {
    const list = [...designRef.current.elements];
    const i = list.findIndex((e) => e.id === id);
    if (i < 0) return;
    const [it] = list.splice(i, 1);
    const j = mode === 'front' ? list.length : mode === 'back' ? 0 : mode === 'up' ? Math.min(list.length, i + 1) : Math.max(0, i - 1);
    list.splice(j, 0, it);
    commit({ ...designRef.current, elements: list });
  };
  const alignSelection = (mode) => {
    const list = designRef.current.elements.filter((e) => selRef.current.includes(e.id));
    if (list.length < 2) return;
    const x1 = Math.min(...list.map((e) => e.x));
    const x2 = Math.max(...list.map((e) => e.x + e.w));
    const y1 = Math.min(...list.map((e) => e.y));
    const y2 = Math.max(...list.map((e) => e.y + e.h));
    patchMany(
      list.map((e) => e.id),
      (e) =>
        mode === 'left'
          ? { x: x1 }
          : mode === 'right'
            ? { x: x2 - e.w }
            : mode === 'hcenter'
              ? { x: (x1 + x2 - e.w) / 2 }
              : mode === 'top'
                ? { y: y1 }
                : mode === 'bottom'
                  ? { y: y2 - e.h }
                  : { y: (y1 + y2 - e.h) / 2 },
    );
  };

  // ---------- unggah ----------
  const requestUpload = (target) => {
    uploadTarget.current = target;
    fileRef.current?.click();
  };
  const readImage = (file, target) =>
    readFile(
      file,
      (src) => {
        if (target.bg) {
          commit({ ...designRef.current, bgImage: src, bgPreset: null, bgFit: designRef.current.bgFit || 'cover' });
          onNotify('Background berhasil diunggah.');
        } else if (target.at) {
          const el = newEl({ type: 'image', name: file.name.replace(/\.\w+$/, ''), src, fit: 'contain', w: 220, h: 160, x: target.at.x - 110, y: target.at.y - 80 });
          commit({ ...designRef.current, elements: [...designRef.current.elements, el] });
          setSelectedIds([el.id]);
        } else patch(target.id, { src });
      },
      onError,
    );
  const onFilePicked = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file && uploadTarget.current) readImage(file, uploadTarget.current);
  };
  const applyBgPreset = (id) => commit({ ...designRef.current, bgPreset: id || null, bgImage: id ? null : designRef.current.bgPreset ? null : designRef.current.bgImage });
  const clearBackground = () => commit({ ...designRef.current, bgPreset: null, bgImage: null });

  // ---------- snap & garis bantu ----------
  const snapMove = (id, x, y, w, h) => {
    if (!snapOn) return { x, y };
    const T = 6 / zoomRef.current;
    const others = designRef.current.elements.filter((e) => e.id !== id && !e.hidden);
    const xs = [0, pw / 2, pw, ...others.flatMap((e) => [e.x, e.x + e.w / 2, e.x + e.w])];
    const ys = [0, ph / 2, ph, ...others.flatMap((e) => [e.y, e.y + e.h / 2, e.y + e.h])];
    const best = (cands, pts) => {
      let d = Infinity;
      let line = 0;
      pts.forEach((p) =>
        cands.forEach((c) => {
          if (Math.abs(c - p) < Math.abs(d)) {
            d = c - p;
            line = c;
          }
        }),
      );
      return Math.abs(d) <= T ? { off: d, line } : null;
    };
    const sx = best(xs, [x, x + w / 2, x + w]);
    const sy = best(ys, [y, y + h / 2, y + h]);
    setGuides({ v: sx ? [sx.line] : [], h: sy ? [sy.line] : [] });
    return { x: x + (sx?.off ?? 0), y: y + (sy?.off ?? 0) };
  };

  // ---------- event kanvas ----------
  const focusRoot = () => rootRef.current?.focus({ preventScroll: true });
  const isAdditive = (e) => !!(e.evt?.shiftKey || e.evt?.metaKey || e.evt?.ctrlKey);
  const onElDown = (e, id) => {
    e.cancelBubble = true;
    focusRoot();
    const el = find(id);
    if (!el) return;
    const cur = selRef.current;
    if (isAdditive(e)) {
      if (el.locked) return;
      const base = cur.filter((x) => !find(x)?.locked);
      setSelectedIds(base.includes(id) ? base.filter((x) => x !== id) : [...base, id]);
    } else if (!cur.includes(id)) setSelectedIds([id]);
    setTab('props');
  };
  const onElClick = (e, id) => {
    if (!isAdditive(e) && selRef.current.length > 1 && selRef.current.includes(id)) setSelectedIds([id]);
  };
  const onElDblClick = (id) => {
    const el = find(id);
    if (!el || el.locked) return;
    if (el.type === 'text' || el.type === 'signer') {
      setSelectedIds([id]);
      setEditText(el.text ?? '');
      setEditingId(id);
    } else if (el.type === 'logo' || el.type === 'image') requestUpload({ id });
  };
  const onDragMove = (e, id) => {
    const node = nodeRefs.current[id];
    const el = find(id);
    if (!node || !el || e.target !== node) return;
    let x = node.x() - el.w / 2;
    let y = node.y() - el.h / 2;
    if (selRef.current.length <= 1) {
      const s = snapMove(id, x, y, el.w, el.h);
      if (s.x !== x || s.y !== y) {
        x = s.x;
        y = s.y;
        node.position({ x: x + el.w / 2, y: y + el.h / 2 });
      }
    }
    apply(mapEls((it) => (it.id === id ? { ...it, x, y } : it)));
  };
  // Transformer mengubah scale; ukurannya dipindah ke w/h supaya teks dibungkus ulang, bukan melar.
  const onTransform = (id, final) => {
    const node = nodeRefs.current[id];
    const el = find(id);
    if (!node || !el) return;
    const w = Math.max(4, el.w * Math.abs(node.scaleX()));
    const h = Math.max(1, el.h * Math.abs(node.scaleY()));
    node.scaleX(1);
    node.scaleY(1);
    let rotation = ((node.rotation() % 360) + 360) % 360;
    if (final) rotation = Math.round(rotation) % 360;
    flushSync(() => apply(mapEls((it) => (it.id === id ? { ...it, w, h, x: node.x() - w / 2, y: node.y() - h / 2, rotation } : it))));
  };
  const onStageDown = (e) => {
    const stage = e.target.getStage();
    const onBg = e.target === stage || e.target.name() === 'background';
    if (!stage || !onBg) return;
    focusRoot();
    if (editingId) finishEdit();
    const p = stage.getRelativePointerPosition();
    if (!p) return;
    const m = { x1: p.x, y1: p.y, x2: p.x, y2: p.y, additive: isAdditive(e) };
    marqueeRef.current = m;
    setMarquee(m);
  };
  const onStageMove = (e) => {
    const m = marqueeRef.current;
    const p = e.target.getStage()?.getRelativePointerPosition();
    if (!m || !p) return;
    marqueeRef.current = { ...m, x2: p.x, y2: p.y };
    setMarquee(marqueeRef.current);
  };
  useEffect(() => {
    const finish = () => {
      gestureRef.current = false;
      const m = marqueeRef.current;
      if (!m) return;
      marqueeRef.current = null;
      setMarquee(null);
      const z = zoomRef.current;
      const box = { x: Math.min(m.x1, m.x2) * z, y: Math.min(m.y1, m.y2) * z, width: Math.abs(m.x2 - m.x1) * z, height: Math.abs(m.y2 - m.y1) * z };
      if (box.width < 4 && box.height < 4) {
        if (!m.additive) setSelectedIds([]);
        return;
      }
      const hit = designRef.current.elements
        .filter((el) => !el.hidden && !el.locked && nodeRefs.current[el.id] && Konva.Util.haveIntersection(box, nodeRefs.current[el.id].getClientRect()))
        .map((el) => el.id);
      setSelectedIds((prev) => (m.additive ? Array.from(new Set([...prev, ...hit])) : hit));
    };
    window.addEventListener('mouseup', finish);
    window.addEventListener('touchend', finish);
    return () => {
      window.removeEventListener('mouseup', finish);
      window.removeEventListener('touchend', finish);
    };
  }, []);

  // Transformer mengikuti seleksi.
  const visibleKey = els.map((e) => `${e.id}${e.hidden ? 'h' : ''}`).join('|');
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const nodes = editingId || exporting ? [] : selectedIds.map((id) => nodeRefs.current[id]).filter(Boolean);
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedIds, editingId, exporting, visibleKey]);

  // ---------- ekspor PNG (2× ukuran halaman) ----------
  useEffect(() => {
    if (!exporting) return undefined;
    const raf = requestAnimationFrame(() => {
      try {
        const stage = stageRef.current;
        const uri = stage.toDataURL({ pixelRatio: (pw * 2 + 0.5) / stage.width(), mimeType: 'image/png' });
        const a = document.createElement('a');
        a.href = uri;
        a.download = `${(template.title || 'template-sertifikat').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        onNotify(`PNG ${pw * 2} × ${ph * 2} px berhasil diunduh.`);
      } catch {
        onError('Gagal mengekspor PNG.');
      }
      setExporting(false);
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exporting]);

  // ---------- edit teks langsung ----------
  function finishEdit() {
    const el = editingId && find(editingId);
    if (el && (el.text ?? '') !== editText) patch(editingId, { text: editText });
    setEditingId(null);
  }

  // ---------- keyboard ----------
  const onKeyDown = (e) => {
    const t = e.target;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable) return;
    const meta = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (meta && k === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if (meta && k === 'y') {
      e.preventDefault();
      redo();
      return;
    }
    if (meta && k === 'a') {
      e.preventDefault();
      setSelectedIds(els.filter((x) => !x.hidden && !x.locked).map((x) => x.id));
      return;
    }
    if (!selectedEls.length) return;
    const free = selectedEls.filter((x) => !x.locked).map((x) => x.id);
    if (meta && k === 'd') {
      e.preventDefault();
      duplicateEls(selectedIds);
      return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeEls(free);
      return;
    }
    if (e.key === 'Escape') {
      setSelectedIds([]);
      return;
    }
    const step = e.shiftKey ? 10 : 1;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (mv[e.key] && free.length) {
      e.preventDefault();
      patchMany(free, (x) => ({ x: x.x + mv[e.key][0], y: x.y + mv[e.key][1] }), 'nudge');
    }
  };

  const resetDesign = () => {
    const d = createDefaultDesign({ orientation: template.orientation, size: template.size, category: template.category, signer: template.signer, official: true });
    commit(d);
    setSelectedIds([]);
    setConfirmReset(false);
    onNotify('Susunan kanvas dikembalikan ke desain bawaan.');
  };

  const setCursor = (c) => {
    const s = stageRef.current;
    if (s) s.container().style.cursor = c;
  };
  const multi = selectedEls.length > 1;
  const lockedSel = selectedEls.some((e) => e.locked);
  const keepRatio = multi || (!!selected && ['logo', 'image', 'qr'].includes(selected.type));
  const anchors = multi ? CORNERS : selected?.type === 'line' ? SIDES : ALL_ANCHORS;

  const api = {
    design,
    pw,
    ph,
    template,
    ctx,
    selected,
    selectedIds,
    select: (id) => setSelectedIds(id ? [id] : []),
    tab,
    setTab,
    patch,
    commit,
    addElement,
    removeEl: (id) => removeEls([id]),
    duplicateEl: (id) => duplicateEls([id]),
    reorder,
    requestUpload,
    readImage,
    applyBgPreset,
    clearBackground,
    onEditSigner,
    restricted,
    fixed,
  };

  return (
    <Box
      ref={rootRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden', background: '#fff', outline: 'none' }}
    >
      <input ref={fileRef} type="file" accept="image/png,image/jpeg" style={{ display: 'none' }} onChange={onFilePicked} />

      {/* Toolbar */}
      <Group spacing={6} px="sm" py={8} sx={{ borderBottom: '1px solid #E4E8EE', background: '#F8FAFC' }}>
        <TB label="Undo (Ctrl+Z)" onClick={undo} disabled={!past.length}>
          <IconArrowBackUp size={17} />
        </TB>
        <TB label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!future.length}>
          <IconArrowForwardUp size={17} />
        </TB>
        <Sep />
        <TB label="Perkecil" onClick={() => setZoom((z) => clamp(+(z - 0.1).toFixed(2), 0.2, 2))}>
          <IconZoomOut size={17} />
        </TB>
        <Text size="xs" weight={700} sx={{ width: 42, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
          {Math.round(zoom * 100)}%
        </Text>
        <TB label="Perbesar" onClick={() => setZoom((z) => clamp(+(z + 0.1).toFixed(2), 0.2, 2))}>
          <IconZoomIn size={17} />
        </TB>
        <TB label="Sesuaikan layar" onClick={fit}>
          <IconMaximize size={17} />
        </TB>
        <Sep />
        <TB label="Grid" active={showGrid} onClick={() => setShowGrid((v) => !v)}>
          <IconGridDots size={17} />
        </TB>
        <TB label="Snap / garis bantu" active={snapOn} onClick={() => setSnapOn((v) => !v)}>
          <IconMagnet size={17} />
        </TB>
        <TB label="Garis margin aman" active={showMargin} onClick={() => setShowMargin((v) => !v)}>
          <IconRuler2 size={17} />
        </TB>
        <TB label="Tampilkan contoh data peserta" active={previewData} onClick={() => setPreviewData((v) => !v)}>
          <IconEye size={17} />
        </TB>
        <Sep />
        {!restricted && <Button
          size="xs"
          variant="default"
          leftIcon={<IconWallpaper size={16} />}
          onClick={() => {
            setSelectedIds([]);
            setTab('page');
          }}
        >
          Background
        </Button>}
        <Button size="xs" leftIcon={<IconDownload size={16} />} onClick={() => setExporting(true)} loading={exporting}>
          Unduh PNG
        </Button>
        <Box sx={{ flex: 1, flexGrow: '1 !important' }} />
        <Text size="xs" color="dimmed" sx={{ '@media (max-width: 1400px)': { display: 'none' } }}>
          Klik 2× teks untuk edit • Shift+klik atau seret area kosong = pilih banyak • Ctrl+D = duplikat • Del = hapus
        </Text>
        {!restricted && (
          <TB label="Reset ke susunan default" onClick={() => setConfirmReset(true)}>
            <IconRotate size={17} />
          </TB>
        )}
      </Group>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '220px minmax(0, 1fr) 320px',
          height: 700,
          // Layar sedang: palet + kanvas berdampingan, panel properti di bawah.
          '@media (max-width: 1180px)': { gridTemplateColumns: '200px minmax(0, 1fr)', gridTemplateRows: '620px auto', height: 'auto' },
          // Ponsel: semua bertumpuk.
          '@media (max-width: 760px)': { gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: 'auto' },
        }}
      >
        <Palette api={api} />

        {/* Kanvas */}
        <Box
          ref={scrollRef}
          sx={{ overflow: 'auto', background: '#E9EDF2', padding: 24, minHeight: 420, '@media (max-width: 760px)': { padding: 12, minHeight: 0, height: 250 } }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedIds([]);
              if (editingId) finishEdit();
            }
          }}
        >
          <Box
            sx={{ position: 'relative', margin: '0 auto', width: pw * zoom, height: ph * zoom, boxShadow: '0 10px 30px rgba(15,23,42,0.18)' }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (!f) return;
              const r = e.currentTarget.getBoundingClientRect();
              readImage(f, { at: { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom } });
            }}
          >
            <Stage
              ref={stageRef}
              width={pw * zoom}
              height={ph * zoom}
              scaleX={zoom}
              scaleY={zoom}
              onMouseDown={onStageDown}
              onTouchStart={onStageDown}
              onMouseMove={onStageMove}
              onTouchMove={onStageMove}
            >
              <Layer>
                <Background design={design} w={pw} h={ph} />
                {showGrid && !exporting && (
                  <Shape
                    listening={false}
                    stroke="rgba(1,109,178,0.12)"
                    strokeWidth={1}
                    sceneFunc={(c, shape) => {
                      c.beginPath();
                      for (let x = 40; x < pw; x += 40) {
                        c.moveTo(x, 0);
                        c.lineTo(x, ph);
                      }
                      for (let y = 40; y < ph; y += 40) {
                        c.moveTo(0, y);
                        c.lineTo(pw, y);
                      }
                      c.strokeShape(shape);
                    }}
                  />
                )}
                {showMargin && !exporting && <Rect listening={false} x={40} y={40} width={pw - 80} height={ph - 80} stroke="#fda4af" strokeWidth={1 / zoom} dash={[6 / zoom, 4 / zoom]} />}
              </Layer>
              <Layer>
                {els.map((el) =>
                  el.hidden ? null : (
                    <KGroup
                      key={el.id}
                      ref={nodeRef(el.id)}
                      x={el.x + el.w / 2}
                      y={el.y + el.h / 2}
                      offsetX={el.w / 2}
                      offsetY={el.h / 2}
                      width={el.w}
                      height={el.h}
                      rotation={el.rotation || 0}
                      opacity={el.opacity ?? 1}
                      draggable={!el.locked && editingId !== el.id && !exporting}
                      onMouseDown={(e) => onElDown(e, el.id)}
                      onTouchStart={(e) => onElDown(e, el.id)}
                      onClick={(e) => onElClick(e, el.id)}
                      onTap={(e) => onElClick(e, el.id)}
                      onDblClick={() => onElDblClick(el.id)}
                      onDblTap={() => onElDblClick(el.id)}
                      onMouseEnter={() => setCursor(el.locked ? 'default' : 'move')}
                      onMouseLeave={() => setCursor('default')}
                      onDragStart={beginGesture}
                      onDragMove={(e) => onDragMove(e, el.id)}
                      onDragEnd={() => setGuides(NO_GUIDES)}
                      onTransformStart={beginGesture}
                      onTransform={() => onTransform(el.id, false)}
                      onTransformEnd={() => onTransform(el.id, true)}
                    >
                      {/* Area klik & ukuran bagi Transformer; elemen tipis diberi area klik lebih lebar. */}
                      <Rect width={el.w} height={el.h} fill="transparent" hitStrokeWidth={Math.min(el.w, el.h) < 8 ? 10 / zoom : 0} />
                      {editingId !== el.id && <ElementBody el={el} data={ctx} preview={showData} showTokens={!showData} />}
                    </KGroup>
                  ),
                )}
                {marquee && (
                  <Rect
                    listening={false}
                    x={Math.min(marquee.x1, marquee.x2)}
                    y={Math.min(marquee.y1, marquee.y2)}
                    width={Math.abs(marquee.x2 - marquee.x1)}
                    height={Math.abs(marquee.y2 - marquee.y1)}
                    fill="rgba(1,109,178,0.08)"
                    stroke={BLUE}
                    strokeWidth={1 / zoom}
                  />
                )}
                {!exporting && guides.v.map((x) => <Line key={`v${x}`} listening={false} points={[x, 0, x, ph]} stroke="#f43f5e" strokeWidth={1 / zoom} />)}
                {!exporting && guides.h.map((y) => <Line key={`h${y}`} listening={false} points={[0, y, pw, y]} stroke="#f43f5e" strokeWidth={1 / zoom} />)}
                <Transformer
                  ref={trRef}
                  resizeEnabled={!lockedSel}
                  rotateEnabled={!lockedSel}
                  keepRatio={keepRatio}
                  enabledAnchors={anchors}
                  flipEnabled={false}
                  ignoreStroke
                  rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
                  rotationSnapTolerance={4}
                  rotateAnchorOffset={28}
                  anchorSize={9}
                  anchorCornerRadius={2}
                  anchorFill="#ffffff"
                  anchorStroke={BLUE}
                  borderStroke={BLUE}
                  borderStrokeWidth={1.5}
                  boundBoxFunc={(o, n) => ((n.width < 8 && n.width < o.width) || (n.height < 3 && n.height < o.height) ? o : n)}
                />
              </Layer>
            </Stage>

            {/* Edit teks: textarea HTML di atas kanvas. */}
            {editingEl && (
              <textarea
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
                aria-label={`Edit ${editingEl.name}`}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={finishEdit}
                onFocus={(e) => e.currentTarget.select()}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Escape') e.currentTarget.blur();
                }}
                style={{
                  position: 'absolute',
                  margin: 0,
                  outline: 'none',
                  resize: 'none',
                  overflow: 'hidden',
                  left: editingEl.x * zoom,
                  top: editingEl.y * zoom,
                  width: editingEl.w * zoom,
                  height: editingEl.h * zoom,
                  transform: `rotate(${editingEl.rotation || 0}deg)`,
                  padding: `0 ${(editingEl.padding || 0) * zoom}px`,
                  border: `1.5px solid ${BLUE}`,
                  background: editingEl.fill && editingEl.fill !== 'transparent' ? editingEl.fill : 'rgba(255,255,255,0.92)',
                  fontSize: (editingEl.fontSize || 16) * zoom,
                  fontFamily: fontFamily(editingEl.fontFamily),
                  color: editingEl.color,
                  fontWeight: editingEl.bold ? 700 : 400,
                  fontStyle: editingEl.italic ? 'italic' : 'normal',
                  textAlign: editingEl.align,
                  lineHeight: editingEl.lineHeight || 1.3,
                  letterSpacing: (editingEl.letterSpacing || 0) * zoom,
                }}
              />
            )}
          </Box>
        </Box>

        <SidePanel
          api={api}
          multiPanel={
            multi ? (
              <MultiPanel count={selectedEls.length} onAlign={alignSelection} onDuplicate={() => duplicateEls(selectedIds)} onDelete={() => removeEls(selectedIds)} />
            ) : null
          }
        />
      </Box>

      <Modal opened={confirmReset} onClose={() => setConfirmReset(false)} centered radius="md" title={<Text weight={700}>Kembalikan ke susunan default?</Text>}>
        <Text size="sm">Semua elemen kanvas diganti dengan desain sertifikat bawaan. Perubahan desain saat ini hilang (masih bisa dibatalkan dengan Undo).</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirmReset(false)}>
            Batal
          </Button>
          <Button color="red" onClick={resetDesign}>
            Kembalikan
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

// ======================================================================
// Panel kiri: background + komponen siap pakai

function BgDropzone({ api }) {
  const [over, setOver] = useState(false);
  return (
    <UnstyledButton
      onClick={() => api.requestUpload({ bg: true })}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f) api.readImage(f, { bg: true });
      }}
      sx={{
        width: '100%',
        borderRadius: 12,
        border: `2px dashed ${over ? BLUE : '#7DD3FC'}`,
        background: over ? '#E0F2FE' : '#F0F9FF',
        padding: 10,
        textAlign: 'center',
      }}
    >
      <IconCloudUpload size={20} color={BLUE} />
      <Text size="xs" weight={700}>
        Unggah Background
      </Text>
      <Text size={10} color="dimmed">
        Klik / seret file ke sini
      </Text>
      <Text size={10} color="dimmed">
        png, jpg, jpeg • maks 5 MB
      </Text>
    </UnstyledButton>
  );
}

// wideAt: lebar layar saat panel melebar penuh, sehingga preset ditampilkan 5 kolom.
function BgPresetGrid({ api, wideAt = 760 }) {
  const { design, pw, ph, applyBgPreset, clearBackground } = api;
  const thumbs = useMemo(() => BG_PRESETS.map((p) => ({ ...p, src: makeBgPreset(p.id, pw, ph) })), [pw, ph]);
  const none = !design.bgPreset && !design.bgImage;
  const tile = (active) => ({ borderRadius: 8, overflow: 'hidden', border: `2px solid ${active ? BLUE : '#E4E8EE'}`, display: 'block', width: '100%' });
  return (
    <SimpleGrid cols={2} spacing={6} breakpoints={[{ maxWidth: wideAt, cols: 5 }]}>
      <UnstyledButton onClick={clearBackground} sx={tile(none)} title="Polos">
        <Box sx={{ aspectRatio: `${pw} / ${ph}`, background: design.bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text size={9} color="dimmed">
            Polos
          </Text>
        </Box>
        <Text size={10} weight={600} px={6} py={3} lineClamp={1}>
          Polos
        </Text>
      </UnstyledButton>
      {thumbs.map((p) => (
        <UnstyledButton key={p.id} onClick={() => applyBgPreset(p.id)} sx={tile(design.bgPreset === p.id)} title={p.label}>
          <img src={p.src} alt={p.label} style={{ width: '100%', display: 'block', aspectRatio: `${pw} / ${ph}` }} />
          <Text size={10} weight={600} px={6} py={3} lineClamp={1}>
            {p.label}
          </Text>
        </UnstyledButton>
      ))}
    </SimpleGrid>
  );
}

const GroupTitle = ({ children }) => (
  <Text size={10} weight={800} color="dimmed" mb={6} sx={{ letterSpacing: 0.8, textTransform: 'uppercase' }}>
    {children}
  </Text>
);

function Palette({ api }) {
  const { design, pw, ph, addElement, restricted } = api;
  const groups = restricted
    ? PALETTE.map((g) => ({ ...g, items: g.items.filter((it) => isEditableInRestricted(it.make(pw, ph))) })).filter((g) => g.items.length)
    : PALETTE;
  return (
    <ScrollArea sx={{ borderRight: '1px solid #E4E8EE', height: '100%', '@media (max-width: 760px)': { height: 300, borderRight: 0, borderBottom: '1px solid #E4E8EE' } }}>
      <Stack spacing="md" p="sm">
        {!restricted && <Box>
          <GroupTitle>Background</GroupTitle>
          <Stack spacing={8}>
            <BgDropzone api={api} />
            {design.bgImage && !design.bgPreset && (
              <Group position="apart" spacing={4} sx={{ border: '1px solid #A7F3D0', background: '#ECFDF5', borderRadius: 8, padding: '4px 8px' }}>
                <Text size={10} weight={600} color="teal">
                  ✓ Background unggahan aktif
                </Text>
                <UnstyledButton onClick={api.clearBackground}>
                  <Text size={10} weight={700} color="red">
                    Hapus
                  </Text>
                </UnstyledButton>
              </Group>
            )}
            <Text size={10} weight={600} color="dimmed">
              atau pilih preset:
            </Text>
            <BgPresetGrid api={api} />
          </Stack>
        </Box>}
        {groups.map((g) => (
          <Box key={g.group}>
            <GroupTitle>{g.group}</GroupTitle>
            <Stack spacing={4}>
              {g.items.map((it) => {
                const slot = it.make(pw, ph).slot;
                const used = !!slot && design.elements.some((e) => e.slot === slot);
                const Icon = ICONS[it.icon] || IconTypography;
                return (
                  <UnstyledButton
                    key={it.label}
                    onClick={() => addElement(it)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 10px',
                      borderRadius: 8,
                      border: `1px solid ${used ? '#A7F3D0' : '#E4E8EE'}`,
                      background: used ? '#ECFDF5' : '#fff',
                      color: used ? '#047857' : '#334155',
                      '&:hover': used ? {} : { borderColor: BLUE, background: '#F0F9FF' },
                    }}
                  >
                    <Icon size={16} />
                    <Text size="xs" weight={600} sx={{ flex: 1, flexGrow: '1 !important' }}>
                      {it.label}
                    </Text>
                    {used ? <IconCheck size={14} /> : <IconPlus size={13} color="#CBD5E1" />}
                  </UnstyledButton>
                );
              })}
            </Stack>
          </Box>
        ))}
      </Stack>
    </ScrollArea>
  );
}

// ======================================================================
// Panel kanan: Properti, Layer, Halaman

function MultiPanel({ count, onAlign, onDuplicate, onDelete }) {
  const items = [
    ['left', 'Rata kiri', IconLayoutAlignLeft],
    ['hcenter', 'Rata tengah horizontal', IconLayoutAlignCenter],
    ['right', 'Rata kanan', IconLayoutAlignRight],
    ['top', 'Rata atas', IconLayoutAlignTop],
    ['vcenter', 'Rata tengah vertikal', IconLayoutAlignMiddle],
    ['bottom', 'Rata bawah', IconLayoutAlignBottom],
  ];
  return (
    <Stack spacing="sm">
      <Text weight={700}>{count} elemen dipilih</Text>
      <Section title="Ratakan">
        <Group spacing={4}>
          {items.map(([k, label, Icon]) => (
            <TB key={k} label={label} onClick={() => onAlign(k)}>
              <Icon size={16} />
            </TB>
          ))}
        </Group>
      </Section>
      <Section title="Aksi">
        <Group grow spacing="xs">
          <Button size="xs" variant="default" leftIcon={<IconCopy size={14} />} onClick={onDuplicate}>
            Duplikat
          </Button>
          <Button size="xs" variant="default" color="red" leftIcon={<IconTrash size={14} />} onClick={onDelete}>
            Hapus
          </Button>
        </Group>
      </Section>
      <Text size="xs" color="dimmed">
        Seret salah satu elemen untuk memindahkan semuanya. Tarik sudut kotak seleksi untuk mengubah ukuran bersama-sama, atau gagang di atasnya untuk memutar.
      </Text>
    </Stack>
  );
}

function PropsPanel({ api }) {
  const { selected: el, pw, ph, patch, duplicateEl, removeEl, reorder, requestUpload, template, ctx, onEditSigner, restricted, fixed } = api;
  if (fixed(el)) {
    return (
      <Stack spacing="sm">
        <Text weight={700}>{el.name}</Text>
        <Group spacing={8} noWrap align="flex-start" sx={{ background: '#F1F5F9', borderRadius: 8, padding: '10px 12px' }}>
          <IconLock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <Text size="sm">Bagian ini mengikuti desain resmi Admin Corpu Pusat dan tidak bisa diubah. Anda dapat mengubah logo, penandatangan, dan footer.</Text>
        </Group>
      </Stack>
    );
  }
  const isTextual = ['text', 'signer', 'social'].includes(el.type);
  const hasImage = ['logo', 'image'].includes(el.type);
  const p = (partial, key) => patch(el.id, partial, key);
  return (
    <Stack spacing="sm">
      <TextInput
        value={el.name}
        onChange={(e) => p({ name: e.currentTarget.value }, 'name')}
        variant="unstyled"
        aria-label="Nama elemen"
        styles={{ input: { fontWeight: 700, fontSize: 16, height: 30 } }}
      />
      <Group spacing={4}>
        {!restricted && (
          <>
            <TB size={30} label="Duplikat (Ctrl+D)" onClick={() => duplicateEl(el.id)}>
              <IconCopy size={15} />
            </TB>
            <TB size={30} label={el.locked ? 'Buka kunci' : 'Kunci'} active={!!el.locked} onClick={() => p({ locked: !el.locked })}>
              {el.locked ? <IconLock size={15} /> : <IconLockOpen size={15} />}
            </TB>
          </>
        )}
        <TB size={30} label={el.hidden ? 'Tampilkan' : 'Sembunyikan'} onClick={() => p({ hidden: !el.hidden })}>
          {el.hidden ? <IconEyeOff size={15} /> : <IconEye size={15} />}
        </TB>
        <TB size={30} label="Ke paling depan" onClick={() => reorder(el.id, 'front')}>
          <IconChevronsUp size={15} />
        </TB>
        <TB size={30} label="Maju satu layer" onClick={() => reorder(el.id, 'up')}>
          <IconArrowUp size={15} />
        </TB>
        <TB size={30} label="Mundur satu layer" onClick={() => reorder(el.id, 'down')}>
          <IconArrowDown size={15} />
        </TB>
        <TB size={30} label="Ke paling belakang" onClick={() => reorder(el.id, 'back')}>
          <IconChevronsDown size={15} />
        </TB>
        {!restricted && !isQrSignature(el) && (
          <TB size={30} label="Hapus (Del)" danger onClick={() => removeEl(el.id)}>
            <IconTrash size={15} />
          </TB>
        )}
      </Group>

      <Section title="Posisi & ukuran">
        <SimpleGrid cols={2} spacing={8}>
          <Num label="X" value={el.x} onChange={(v) => p({ x: v }, 'x')} />
          <Num label="Y" value={el.y} onChange={(v) => p({ y: v }, 'y')} />
          <Num label="Lebar" value={el.w} min={8} onChange={(v) => p({ w: v }, 'w')} />
          <Num label="Tinggi" value={el.h} min={1} onChange={(v) => p({ h: v }, 'h')} />
          <Num label="Rotasi °" value={el.rotation || 0} precision={0} onChange={(v) => p({ rotation: ((v % 360) + 360) % 360 }, 'rot')} />
          <Num label="Opacity %" value={Math.round((el.opacity ?? 1) * 100)} precision={0} min={0} max={100} onChange={(v) => p({ opacity: clamp(v, 0, 100) / 100 }, 'op')} />
        </SimpleGrid>
        <Group grow spacing={8}>
          <Button size="xs" variant="default" px={6} onClick={() => p({ x: (pw - el.w) / 2 })}>
            Tengah Horizontal
          </Button>
          <Button size="xs" variant="default" px={6} onClick={() => p({ y: (ph - el.h) / 2 })}>
            Tengah Vertikal
          </Button>
        </Group>
      </Section>

      {hasImage && (
        <Section title={el.type === 'logo' ? 'File logo' : 'Gambar'}>
          <Group spacing={8} noWrap sx={{ border: '1px solid #E4E8EE', borderRadius: 10, padding: '4px 4px 4px 10px' }}>
            <Text size="xs" color="dimmed" sx={{ flex: 1, flexGrow: '1 !important' }} lineClamp={1}>
              {el.src ? 'File terpilih' : 'Belum ada file'}
            </Text>
            <Button size="xs" leftIcon={<IconCloudUpload size={14} />} onClick={() => requestUpload({ id: el.id })}>
              Pilih file
            </Button>
          </Group>
          <Text size={11} color="dimmed">
            Maks. 5 MB, format png, jpg, dan jpeg. Klik dua kali elemen di kanvas juga membuka pilihan file.
          </Text>
          <Group spacing={8} align="flex-end" noWrap>
            <Select
              size="xs"
              label="Mode"
              data={[
                { value: 'contain', label: 'Muat (contain)' },
                { value: 'cover', label: 'Penuh (cover)' },
              ]}
              value={el.fit || 'contain'}
              onChange={(v) => p({ fit: v })}
              sx={{ flex: 1, flexGrow: '1 !important' }}
              withinPortal
            />
            {el.src && (
              <Button size="xs" variant="default" color="red" onClick={() => p({ src: null })}>
                Hapus
              </Button>
            )}
          </Group>
        </Section>
      )}

      {isTextual && el.type !== 'social' && (
        <Section title="Isi teks">
          <Textarea size="xs" autosize minRows={el.type === 'signer' ? 3 : 4} value={el.text ?? ''} onChange={(e) => p({ text: e.currentTarget.value }, 'text')} aria-label="Isi teks" />
          {el.type === 'signer' && (
            <Text size={11} color="dimmed">
              Baris pertama = nama (tebal), baris berikutnya = jabatan.
            </Text>
          )}
          <Text size={11} weight={600} color="dimmed">
            Sisipkan data dinamis:
          </Text>
          <Group spacing={4}>
            {VARIABLES.map((v) => (
              <Tooltip key={v.key} label={`Diambil dari: ${v.source}`} withArrow withinPortal openDelay={400}>
                <UnstyledButton
                  onClick={() => p({ text: `${el.text ?? ''}{{${v.key}}}` })}
                  sx={{ padding: '3px 9px', borderRadius: 999, background: '#F0F9FF', border: '1px solid #BAE6FD', color: BLUE, fontSize: 11, fontWeight: 700 }}
                >
                  {v.label}
                </UnstyledButton>
              </Tooltip>
            ))}
          </Group>
        </Section>
      )}

      {el.slot && SIGNER_SLOTS.includes(el.slot) && (
        <Box sx={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: 10 }}>
          <Text size={11} color="#92400E">
            <b>Terhubung dengan form Penandatangan.</b> Perubahan di sini ikut mengubah form, dan sebaliknya.
          </Text>
          {onEditSigner && (
            <UnstyledButton onClick={onEditSigner} mt={4}>
              <Text size={11} weight={700} color="pelindo">
                Edit di form Penandatangan ↓
              </Text>
            </UnstyledButton>
          )}
        </Box>
      )}

      {isQrSignature(el) && (
        <Section title="Tanda tangan QR">
          <Text size={11} color="dimmed">
            QR Code dibuat otomatis saat sertifikat terbit dan unik untuk tiap sertifikat. Bila dipindai, QR membuka halaman verifikasi berisi data sertifikat dan penandatangan. Komponen ini bisa digeser dan diubah ukurannya, tetapi tidak bisa dihapus.
          </Text>
        </Section>
      )}

      {el.type === 'text' && (
        <Section title="Latar teks">
          <SimpleGrid cols={2} spacing={8}>
            <ColorInput size="xs" label="Warna latar" value={el.fill && el.fill !== 'transparent' ? el.fill : ''} placeholder="Tanpa latar" onChange={(v) => p({ fill: v || undefined }, 'tfill')} withinPortal />
            <Num label="Padding" value={el.padding || 0} min={0} precision={0} onChange={(v) => p({ padding: v }, 'pad')} />
          </SimpleGrid>
        </Section>
      )}

      {isTextual && DATE_TOKENS.test(el.text ?? '') && (
        <Section title="Tanggal & masa aktif">
          <Select size="xs" label="Format tanggal" data={DATE_FORMATS} value={el.dateFormat || 'id_long'} onChange={(v) => p({ dateFormat: v })} withinPortal />
          <Box sx={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 10, padding: 10 }}>
            <Group position="apart">
              <Text size={11}>Masa aktif template</Text>
              <Text size={11} weight={700} color="pelindo">
                {validityText(template.validity)}
              </Text>
            </Group>
            <Group position="apart">
              <Text size={11}>Contoh terbit</Text>
              <Text size={11} weight={700}>
                {formatDateFmt(ctx.issueIso, el.dateFormat)}
              </Text>
            </Group>
            <Group position="apart">
              <Text size={11}>Contoh berakhir</Text>
              <Text size={11} weight={700}>
                {(() => {
                  const exp = addValidity(ctx.issueIso, template.validity);
                  return exp ? formatDateFmt(exp, el.dateFormat) : 'Seumur Hidup';
                })()}
              </Text>
            </Group>
            <Text size={11} color="dimmed" mt={4} sx={{ borderTop: '1px solid #BAE6FD', paddingTop: 4 }}>
              Hasil: <b style={{ color: '#0f172a' }}>{fillVars(el.text ?? '', ctx, el.dateFormat)}</b>
            </Text>
          </Box>
          <Text size={11} color="dimmed">
            Tanggal berakhir = tanggal terbit + masa aktif. Ubah masa aktif di Pengaturan template.
          </Text>
        </Section>
      )}

      {el.type === 'social' && (
        <Section title="Social media links">
          {SOCIAL_FIELDS.map(([key, ph2]) => {
            const Icon = SOCIAL_ICONS[key];
            return (
              <TextInput
                key={key}
                size="xs"
                icon={<Icon size={15} />}
                placeholder={ph2}
                value={el.links?.[key] ?? ''}
                onChange={(e) => p({ links: { ...el.links, [key]: e.currentTarget.value } }, `l${key}`)}
                aria-label={key}
              />
            );
          })}
        </Section>
      )}

      {isTextual && (
        <Section title="Tipografi">
          <Select size="xs" label="Font" data={FONTS.map((f) => ({ value: f.value, label: f.label }))} value={el.fontFamily || 'sans'} onChange={(v) => p({ fontFamily: v })} withinPortal />
          <SimpleGrid cols={2} spacing={8}>
            <Num label="Ukuran" value={el.fontSize || 16} min={6} max={200} onChange={(v) => p({ fontSize: v }, 'fs')} />
            <Num label="Spasi huruf" value={el.letterSpacing || 0} step={0.5} onChange={(v) => p({ letterSpacing: v }, 'ls')} />
            <Num label="Tinggi baris" value={el.lineHeight || 1.3} step={0.1} min={0.8} max={3} precision={2} onChange={(v) => p({ lineHeight: v }, 'lh')} />
            <ColorInput size="xs" label="Warna" value={el.color || '#000000'} onChange={(v) => p({ color: v }, 'color')} withinPortal />
          </SimpleGrid>
          <Group spacing={4}>
            <TB label="Tebal" active={!!el.bold} onClick={() => p({ bold: !el.bold })}>
              <IconBold size={15} />
            </TB>
            <TB label="Miring" active={!!el.italic} onClick={() => p({ italic: !el.italic })}>
              <IconItalic size={15} />
            </TB>
            <TB label="Garis bawah" active={!!el.underline} onClick={() => p({ underline: !el.underline })}>
              <IconUnderline size={15} />
            </TB>
            <TB label="HURUF BESAR" active={!!el.uppercase} onClick={() => p({ uppercase: !el.uppercase })}>
              <Text size={10} weight={900}>
                Aa
              </Text>
            </TB>
            <Sep />
            <TB label="Rata kiri" active={el.align === 'left'} onClick={() => p({ align: 'left' })}>
              <IconAlignLeft size={15} />
            </TB>
            <TB label="Rata tengah" active={el.align === 'center'} onClick={() => p({ align: 'center' })}>
              <IconAlignCenter size={15} />
            </TB>
            <TB label="Rata kanan" active={el.align === 'right'} onClick={() => p({ align: 'right' })}>
              <IconAlignRight size={15} />
            </TB>
          </Group>
          {el.type === 'text' && (
            <Select
              size="xs"
              label="Posisi vertikal"
              data={[
                { value: 'top', label: 'Atas' },
                { value: 'middle', label: 'Tengah' },
                { value: 'bottom', label: 'Bawah' },
              ]}
              value={el.valign || 'top'}
              onChange={(v) => p({ valign: v })}
              withinPortal
            />
          )}
        </Section>
      )}

      {(el.type === 'shape' || el.type === 'line') && (
        <Section title="Warna & garis tepi">
          <SimpleGrid cols={2} spacing={8}>
            <ColorInput size="xs" label="Isi" value={el.fill && el.fill !== 'transparent' ? el.fill : ''} placeholder="Transparan" onChange={(v) => p({ fill: v || 'transparent' }, 'fill')} withinPortal />
            {el.type === 'shape' && <ColorInput size="xs" label="Warna tepi" value={el.stroke || BLUE} onChange={(v) => p({ stroke: v }, 'stroke')} withinPortal />}
            {el.type === 'shape' && <Num label="Tebal tepi" value={el.strokeWidth || 0} min={0} onChange={(v) => p({ strokeWidth: v }, 'sw')} />}
            {el.type === 'shape' && el.shape !== 'ellipse' && <Num label="Sudut" value={el.radius || 0} min={0} onChange={(v) => p({ radius: v }, 'rad')} />}
          </SimpleGrid>
        </Section>
      )}
    </Stack>
  );
}

function LayersPanel({ api }) {
  const { design, selectedIds, select, patch, reorder, fixed, restricted } = api;
  if (!design.elements.length) {
    return (
      <Text size="sm" color="dimmed" align="center" py="xl">
        Kanvas masih kosong.
      </Text>
    );
  }
  const mini = (label, onClick, Icon) => (
    <ActionIcon
      size="sm"
      variant="subtle"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <Icon size={14} />
    </ActionIcon>
  );
  return (
    <Stack spacing={4}>
      {[...design.elements].reverse().map((el) => (
        <Group
          key={el.id}
          spacing={4}
          noWrap
          onClick={() => select(el.id)}
          sx={{
            cursor: 'pointer',
            padding: '5px 8px',
            borderRadius: 8,
            border: `1px solid ${selectedIds.includes(el.id) ? BLUE : '#E4E8EE'}`,
            background: selectedIds.includes(el.id) ? '#F0F9FF' : '#fff',
            opacity: el.hidden ? 0.5 : 1,
          }}
        >
          <Text size="xs" weight={600} lineClamp={1} sx={{ flex: 1, flexGrow: '1 !important' }}>
            {el.name}
          </Text>
          {fixed(el) ? (
            <Tooltip label="Mengikuti desain resmi" withinPortal>
              <Box sx={{ display: 'flex', color: '#94A3B8', padding: 4 }}>
                <IconLock size={14} />
              </Box>
            </Tooltip>
          ) : (
            <>
              {mini(el.hidden ? 'Tampilkan' : 'Sembunyikan', () => patch(el.id, { hidden: !el.hidden }), el.hidden ? IconEyeOff : IconEye)}
              {!restricted && mini(el.locked ? 'Buka kunci' : 'Kunci', () => patch(el.id, { locked: !el.locked }), el.locked ? IconLock : IconLockOpen)}
              {!restricted && mini('Naik', () => reorder(el.id, 'up'), IconArrowUp)}
              {!restricted && mini('Turun', () => reorder(el.id, 'down'), IconArrowDown)}
            </>
          )}
        </Group>
      ))}
    </Stack>
  );
}

function PagePanel({ api }) {
  const { design, pw, ph, commit, template, clearBackground, restricted } = api;
  if (restricted) {
    return (
      <Text size="sm" color="dimmed">
        Background dan ukuran halaman mengikuti desain resmi Admin Corpu Pusat.
      </Text>
    );
  }
  return (
    <Stack spacing="sm">
      <Section title="Background halaman">
        <BgDropzone api={api} />
        <Text size={11} color="dimmed">
          Disarankan ukuran {pw * 2} × {ph * 2} px agar tajam saat dicetak. Background boleh sudah berisi ornamen/pola; teks dan logo diletakkan di atasnya.
        </Text>
        <Text size={10} weight={600} color="dimmed">
          Preset siap pakai
        </Text>
        <BgPresetGrid api={api} wideAt={1180} />
        {(design.bgImage || design.bgPreset) && (
          <SimpleGrid cols={2} spacing={8}>
            <Num
              label="Opacity %"
              value={Math.round((design.bgOpacity ?? 1) * 100)}
              precision={0}
              min={0}
              max={100}
              onChange={(v) => commit({ ...design, bgOpacity: clamp(v, 0, 100) / 100 }, false)}
            />
            {!design.bgPreset && (
              <Select
                size="xs"
                label="Mode"
                data={[
                  { value: 'cover', label: 'Penuh (crop)' },
                  { value: 'contain', label: 'Muat utuh' },
                  { value: 'fill', label: 'Regangkan' },
                ]}
                value={design.bgFit || 'cover'}
                onChange={(v) => commit({ ...design, bgFit: v })}
                withinPortal
              />
            )}
          </SimpleGrid>
        )}
        <ColorInput size="xs" label="Warna dasar" value={design.bgColor} onChange={(v) => commit({ ...design, bgColor: v }, false)} withinPortal />
        {(design.bgImage || design.bgPreset) && (
          <Button size="xs" variant="default" color="red" onClick={clearBackground}>
            Hapus background
          </Button>
        )}
      </Section>
      <Section title="Ukuran kanvas">
        <Text size="xs" color="dimmed">
          {template.orientation === 'PORTRAIT' ? 'Portrait' : 'Landscape'} • {template.size || 'A4'} • {pw} × {ph} px
        </Text>
      </Section>
    </Stack>
  );
}

function SidePanel({ api, multiPanel }) {
  const { tab, setTab, selected } = api;
  const tabs = [
    ['props', 'Properti', IconAdjustmentsHorizontal],
    ['layers', 'Layer', IconStack2],
    ['page', 'Halaman', IconFileText],
  ];
  return (
    <Box
      sx={{
        borderLeft: '1px solid #E4E8EE',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        '@media (max-width: 1180px)': { gridColumn: '1 / -1', height: 540, borderLeft: 0, borderTop: '1px solid #E4E8EE' },
      }}
    >
      <Group spacing={0} noWrap sx={{ borderBottom: '1px solid #E4E8EE' }}>
        {tabs.map(([k, label, Icon]) => (
          <UnstyledButton
            key={k}
            onClick={() => setTab(k)}
            sx={{
              flex: 1, flexGrow: '1 !important',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '10px 0',
              fontSize: 13,
              fontWeight: 700,
              color: tab === k ? BLUE : '#64748B',
              borderBottom: `2px solid ${tab === k ? BLUE : 'transparent'}`,
            }}
          >
            <Icon size={15} />
            {label}
          </UnstyledButton>
        ))}
      </Group>
      <ScrollArea sx={{ flex: 1, flexGrow: '1 !important' }}>
        <Box p="sm">
          {tab === 'props' && multiPanel}
          {tab === 'props' && !multiPanel && !selected && (
            <Stack align="center" spacing={6} py={40}>
              <IconAdjustmentsHorizontal size={24} color="#94A3B8" />
              <Text size="sm" weight={600} color="dimmed">
                Pilih elemen di kanvas
              </Text>
              <Text size="xs" color="dimmed">
                atau tambahkan komponen dari panel kiri.
              </Text>
            </Stack>
          )}
          {tab === 'props' && !multiPanel && selected && <PropsPanel api={api} />}
          {tab === 'layers' && <LayersPanel api={api} />}
          {tab === 'page' && <PagePanel api={api} />}
        </Box>
      </ScrollArea>
    </Box>
  );
}
