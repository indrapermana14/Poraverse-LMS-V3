import { useEffect, useRef } from 'react';
import { ActionIcon, Box, Button, Group, Tooltip } from '@mantine/core';
import {
  IconAlignCenter,
  IconAlignLeft,
  IconAlignRight,
  IconBold,
  IconClearFormatting,
  IconItalic,
  IconLink,
  IconList,
  IconListNumbers,
  IconUnderline,
} from '@tabler/icons-react';

const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'H1', 'H2', 'H3', 'P', 'DIV', 'BR', 'UL', 'OL', 'LI', 'A', 'SPAN']);

// Membersihkan HTML dari editor: hanya tag format dasar, tautan http(s), dan
// perataan teks yang dipertahankan.
export function sanitizeHtml(html = '') {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) return;
      if (child.nodeType !== 1 || !ALLOWED.has(child.tagName)) {
        if (child.nodeType === 1 && !['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(child.tagName)) {
          walk(child);
          child.replaceWith(...child.childNodes);
        } else child.remove();
        return;
      }
      const align = child.style?.textAlign;
      const href = child.tagName === 'A' ? child.getAttribute('href') || '' : '';
      [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));
      if (align && ['left', 'center', 'right'].includes(align)) child.style.textAlign = align;
      if (child.tagName === 'A') {
        if (/^https?:\/\//i.test(href)) {
          child.setAttribute('href', href);
          child.setAttribute('target', '_blank');
          child.setAttribute('rel', 'noopener noreferrer');
        }
      }
      walk(child);
    });
  };
  walk(doc.body.firstChild);
  return doc.body.firstChild.innerHTML;
}

const contentSx = {
  fontSize: 14,
  lineHeight: 1.6,
  '& h1': { fontSize: 22, margin: '8px 0' },
  '& h2': { fontSize: 18, margin: '8px 0' },
  '& h3': { fontSize: 16, margin: '6px 0' },
  '& p, & div': { margin: '0 0 6px' },
  '& ul, & ol': { paddingLeft: 22, margin: '4px 0' },
  '& a': { color: '#0B5FA5' },
};

// Tampilan baca-saja untuk HTML hasil editor.
export function RichText({ html, sx }) {
  return <Box sx={{ ...contentSx, ...sx }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />;
}

const TOOLS = [
  { cmd: 'bold', icon: IconBold, label: 'Tebal' },
  { cmd: 'italic', icon: IconItalic, label: 'Miring' },
  { cmd: 'underline', icon: IconUnderline, label: 'Garis bawah' },
  { block: 'H1', text: 'H1', label: 'Judul 1' },
  { block: 'H2', text: 'H2', label: 'Judul 2' },
  { block: 'H3', text: 'H3', label: 'Judul 3' },
  { block: 'P', text: 'P', label: 'Paragraf' },
  { cmd: 'justifyLeft', icon: IconAlignLeft, label: 'Rata kiri' },
  { cmd: 'justifyCenter', icon: IconAlignCenter, label: 'Rata tengah' },
  { cmd: 'justifyRight', icon: IconAlignRight, label: 'Rata kanan' },
  { cmd: 'insertUnorderedList', icon: IconList, label: 'Daftar berpoin' },
  { cmd: 'insertOrderedList', icon: IconListNumbers, label: 'Daftar bernomor' },
  { link: true, icon: IconLink, label: 'Sisipkan tautan' },
  { clear: true, icon: IconClearFormatting, label: 'Hapus format' },
];

// Editor teks sederhana tanpa library tambahan (contentEditable).
export default function RichTextEditor({ value, onChange, placeholder = 'Tulis deskripsi…', minHeight = 160, onClear, label = 'Deskripsi' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== (value || '')) el.innerHTML = value || '';
  }, [value]);

  const emit = () => onChange(ref.current.innerHTML === '<br>' ? '' : ref.current.innerHTML);
  const run = (tool) => {
    ref.current.focus();
    if (tool.cmd) document.execCommand(tool.cmd);
    if (tool.block) document.execCommand('formatBlock', false, tool.block);
    if (tool.clear) {
      document.execCommand('removeFormat');
      document.execCommand('unlink');
      document.execCommand('formatBlock', false, 'P');
    }
    if (tool.link) {
      const url = window.prompt('Alamat tautan (diawali https://)', 'https://');
      if (url && /^https?:\/\/\S+/i.test(url)) document.execCommand('createLink', false, url);
    }
    emit();
  };

  return (
    <Box>
      <Box sx={{ border: '1px solid #DDE2E8', borderRadius: 10, overflow: 'hidden', '&:focus-within': { borderColor: '#4C95D3' } }}>
        <Group spacing={2} px={8} py={6} sx={{ background: '#F8FAFC', borderBottom: '1px solid #E4E8EE' }}>
          {TOOLS.map((t) => (
            <Tooltip key={t.label} label={t.label} withinPortal openDelay={400}>
              <ActionIcon
                variant="subtle"
                color="dark"
                size="md"
                aria-label={t.label}
                onMouseDown={(e) => {
                  e.preventDefault();
                  run(t);
                }}
              >
                {t.icon ? <t.icon size={16} /> : <span style={{ fontSize: 11, fontWeight: 600 }}>{t.text}</span>}
              </ActionIcon>
            </Tooltip>
          ))}
        </Group>
        <Box
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          data-placeholder={placeholder}
          onInput={emit}
          onBlur={emit}
          sx={{
            ...contentSx,
            minHeight,
            padding: '12px 16px',
            outline: 'none',
            background: '#fff',
            '&:empty:before': { content: 'attr(data-placeholder)', color: '#98A2B3' },
          }}
        />
      </Box>
      {onClear && (
        <Button size="xs" variant="default" mt="xs" onClick={onClear}>
          Hapus isi
        </Button>
      )}
    </Box>
  );
}
