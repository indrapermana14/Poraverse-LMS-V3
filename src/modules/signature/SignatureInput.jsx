// Isian gambar tanda tangan: unggah berkas (PNG/JPG ≤ 1 MB) atau gambar
// langsung dengan mouse/jari di kanvas. Hasilnya data URL PNG.
import { useEffect, useRef, useState } from 'react';
import { Box, Button, FileButton, Group, Image, PasswordInput, SegmentedControl, SimpleGrid, Text } from '@mantine/core';
import { IconEraser, IconUpload } from '@tabler/icons-react';

const MAX = 1024 * 1024;

export function SignaturePad({ onChange, height = 160 }) {
  const ref = useRef(null);
  const drawing = useRef(false);
  const dirty = useRef(false);
  useEffect(() => {
    const c = ref.current;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio;
    c.height = height * ratio;
    const ctx = c.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1E3A8A';
  }, [height]);
  const pos = (e) => {
    const r = ref.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  };
  const start = (e) => {
    e.preventDefault();
    drawing.current = true;
    const ctx = ref.current.getContext('2d');
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = ref.current.getContext('2d');
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    dirty.current = true;
  };
  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (dirty.current) onChange(ref.current.toDataURL('image/png'));
  };
  const clear = () => {
    const c = ref.current;
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
    dirty.current = false;
    onChange(null);
  };
  return (
    <Box>
      <Box
        component="canvas"
        ref={ref}
        aria-label="Area menggambar tanda tangan"
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={end}
        onMouseLeave={end}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
        sx={{ width: '100%', height, display: 'block', border: '1px dashed #94A3B8', borderRadius: 12, background: '#fff', cursor: 'crosshair', touchAction: 'none' }}
      />
      <Group position="apart" mt={6}>
        <Text size="xs" color="dimmed">
          Gambar tanda tangan dengan mouse atau jari di kotak di atas.
        </Text>
        <Button size="xs" variant="subtle" leftIcon={<IconEraser size={14} />} onClick={clear}>
          Hapus coretan
        </Button>
      </Group>
    </Box>
  );
}

// mode unggah/gambar + pratinjau gambar terpilih.
export function SignatureImageInput({ value, onChange, error, onError = () => {} }) {
  const [mode, setMode] = useState('upload');
  const read = (f) => {
    if (!f) return;
    if (!['image/png', 'image/jpeg'].includes(f.type)) return onError('Format tanda tangan harus PNG atau JPG.');
    if (f.size > MAX) return onError('Ukuran tanda tangan maksimal 1 MB.');
    const r = new FileReader();
    r.onload = () => onChange(String(r.result));
    r.readAsDataURL(f);
    return undefined;
  };
  return (
    <Box>
      <Text size="sm" weight={500} mb={6}>
        Tanda tangan <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      <SegmentedControl
        size="xs"
        mb="sm"
        value={mode}
        onChange={setMode}
        data={[
          { value: 'upload', label: 'Unggah gambar' },
          { value: 'draw', label: 'Gambar langsung' },
        ]}
      />
      {mode === 'upload' ? (
        <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          <Box sx={{ border: `1px dashed ${error ? '#FA5252' : '#CBD5E1'}`, borderRadius: 12, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
            {value ? <Image src={value} height={110} fit="contain" alt="Pratinjau tanda tangan" /> : <Text size="sm" color="dimmed">Belum ada tanda tangan</Text>}
          </Box>
          <Box>
            <Text size="xs" color="dimmed" mb="xs">
              PNG berlatar transparan agar menyatu dengan latar sertifikat. JPG atau PNG, maksimal 1 MB.
            </Text>
            <FileButton accept="image/png,image/jpeg" onChange={read}>
              {(props) => (
                <Button {...props} variant="default" leftIcon={<IconUpload size={16} />}>
                  {value ? 'Ganti gambar' : 'Pilih gambar'}
                </Button>
              )}
            </FileButton>
          </Box>
        </SimpleGrid>
      ) : (
        <SignaturePad onChange={onChange} />
      )}
      {error && (
        <Text size="xs" color="red" mt={4}>
          {error}
        </Text>
      )}
    </Box>
  );
}

export function PinFields({ pin, confirm, onPin, onConfirm, errors = {} }) {
  const clean = (v) => v.replace(/\D/g, '').slice(0, 6);
  return (
    <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
      <PasswordInput
        label="PIN tanda tangan"
        withAsterisk
        description="6 angka. Diminta setiap tanda tangan dipakai di template sertifikat."
        inputMode="numeric"
        value={pin}
        onChange={(e) => onPin(clean(e.currentTarget.value))}
        error={errors.pin}
        autoComplete="new-password"
      />
      <PasswordInput
        label="Ulangi PIN"
        withAsterisk
        description="Ketik ulang PIN yang sama."
        inputMode="numeric"
        value={confirm}
        onChange={(e) => onConfirm(clean(e.currentTarget.value))}
        error={errors.confirm}
        autoComplete="new-password"
      />
    </SimpleGrid>
  );
}

export function pinErrors(pin, confirm) {
  const e = {};
  if (!/^\d{6}$/.test(pin)) e.pin = 'PIN harus 6 angka';
  else if (pin !== confirm) e.confirm = 'PIN tidak sama';
  return e;
}
