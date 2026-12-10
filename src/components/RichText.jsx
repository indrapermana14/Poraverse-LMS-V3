// Text editor (tebal, miring, garis bawah, coret, bullet, penomoran, tautan) seperti
// LMS v2, dan tampilan bacanya. Isi disimpan sebagai HTML; dirender lewat tiptap
// (bukan innerHTML) sehingga hanya format yang dikenal editor yang tampil.
// Toolbar dibuat sendiri (bukan @mantine/tiptap) karena paket itu butuh @tabler/icons v1.
import { useEffect, useReducer, useRef } from 'react';
import { ActionIcon, Box, Group, Input, Tooltip, TypographyStylesProvider } from '@mantine/core';
import { IconBold, IconClearFormatting, IconItalic, IconLink, IconList, IconListNumbers, IconStrikethrough, IconUnderline, IconUnlink } from '@tabler/icons-react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { toHtml } from '@/data/richText';

const extensions = (placeholder) => [
  StarterKit.configure({ heading: false, codeBlock: false, code: false, blockquote: false, horizontalRule: false }),
  Underline,
  Link.configure({ openOnClick: false, autolink: true, protocols: ['http', 'https', 'mailto'] }),
  Placeholder.configure({ placeholder: placeholder || '' }),
];

const contentSx = {
  '& .ProseMirror': { outline: 'none', lineHeight: 1.6 },
  '& .ProseMirror p': { margin: '0 0 6px' },
  '& .ProseMirror ul, & .ProseMirror ol': { margin: '0 0 6px', paddingLeft: 22 },
  '& .ProseMirror a': { color: '#0B5FA5' },
  '& .ProseMirror p.is-editor-empty:first-of-type::before': { content: 'attr(data-placeholder)', color: '#ADB5BD', float: 'left', height: 0, pointerEvents: 'none' },
};

function Tool({ label, icon: Icon, active, onClick, disabled }) {
  return (
    <Tooltip label={label} withArrow openDelay={300}>
      <ActionIcon
        size="md"
        variant={active ? 'light' : 'subtle'}
        color={active ? 'pelindo' : 'gray'}
        aria-label={label}
        aria-pressed={!!active}
        disabled={disabled}
        // mousedown dicegah supaya seleksi teks di editor tidak hilang.
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
      >
        <Icon size={16} />
      </ActionIcon>
    </Tooltip>
  );
}

export function RichTextField({ id, label, description, placeholder, value, onChange, error, withAsterisk, minHeight = 110, disabled = false }) {
  // tiptap memegang callback dari render pertama; ref menjaga onChange tetap terbaru.
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  // Toolbar perlu render ulang saat seleksi/format berubah.
  const [, refresh] = useReducer((x) => x + 1, 0);
  const editor = useEditor({
    extensions: extensions(placeholder),
    content: toHtml(value),
    editable: !disabled,
    editorProps: { attributes: { id: id ? `${id}-editor` : undefined, 'aria-label': label || 'Isi teks' } },
    // Editor kosong disimpan sebagai '' supaya validasi "wajib diisi" tetap jalan.
    onUpdate: ({ editor: e }) => changeRef.current(e.isEmpty ? '' : e.getHTML()),
    onSelectionUpdate: refresh,
    onTransaction: refresh,
  });
  // Nilai diganti dari luar (mis. draft dimuat ulang): samakan isi editor.
  useEffect(() => {
    if (!editor) return;
    const next = toHtml(value);
    if (next !== (editor.isEmpty ? '' : editor.getHTML())) editor.commands.setContent(next, false);
  }, [value, editor]);

  const chain = () => editor.chain().focus();
  const setLink = () => {
    const prev = editor.getAttributes('link').href || 'https://';
    const url = window.prompt('Alamat tautan', prev);
    if (url === null) return;
    if (!url.trim() || url.trim() === 'https://') chain().extendMarkRange('link').unsetLink().run();
    else chain().extendMarkRange('link').setLink({ href: url.trim() }).run();
  };

  return (
    <Input.Wrapper id={id} label={label} description={description} error={error} withAsterisk={withAsterisk} inputWrapperOrder={['label', 'description', 'input', 'error']}>
      <Box mt={4} sx={{ border: `1px solid ${error ? '#fa5252' : '#CED4DA'}`, borderRadius: 8, background: disabled ? '#F1F3F5' : '#fff', '&:focus-within': { borderColor: error ? '#fa5252' : '#0B5FA5' } }}>
        {editor && !disabled && (
          <Group spacing={2} px={6} py={4} sx={{ borderBottom: '1px solid #E9ECEF' }}>
            <Tool label="Tebal" icon={IconBold} active={editor.isActive('bold')} onClick={() => chain().toggleBold().run()} />
            <Tool label="Miring" icon={IconItalic} active={editor.isActive('italic')} onClick={() => chain().toggleItalic().run()} />
            <Tool label="Garis bawah" icon={IconUnderline} active={editor.isActive('underline')} onClick={() => chain().toggleUnderline().run()} />
            <Tool label="Coret" icon={IconStrikethrough} active={editor.isActive('strike')} onClick={() => chain().toggleStrike().run()} />
            <Box sx={{ width: 1, height: 20, background: '#E9ECEF', margin: '0 4px' }} />
            <Tool label="Bullet" icon={IconList} active={editor.isActive('bulletList')} onClick={() => chain().toggleBulletList().run()} />
            <Tool label="Penomoran" icon={IconListNumbers} active={editor.isActive('orderedList')} onClick={() => chain().toggleOrderedList().run()} />
            <Box sx={{ width: 1, height: 20, background: '#E9ECEF', margin: '0 4px' }} />
            <Tool label="Tautan" icon={IconLink} active={editor.isActive('link')} onClick={setLink} />
            <Tool label="Hapus tautan" icon={IconUnlink} disabled={!editor.isActive('link')} onClick={() => chain().unsetLink().run()} />
            <Tool label="Hapus format" icon={IconClearFormatting} onClick={() => chain().unsetAllMarks().clearNodes().run()} />
          </Group>
        )}
        <Box px="sm" py={8} sx={{ ...contentSx, '& .ProseMirror': { ...contentSx['& .ProseMirror'], minHeight }, cursor: disabled ? 'not-allowed' : 'text', opacity: disabled ? 0.6 : 1, fontSize: 14 }} onClick={() => !disabled && editor?.commands.focus()}>
          <EditorContent editor={editor} />
        </Box>
      </Box>
    </Input.Wrapper>
  );
}

// Tampilan baca teks berformat.
export function RichTextView({ value, size }) {
  const editor = useEditor({ extensions: extensions(), content: toHtml(value), editable: false }, [value]);
  return (
    <TypographyStylesProvider sx={{ ...contentSx, fontSize: size === 'sm' ? 14 : undefined }}>
      <EditorContent editor={editor} />
    </TypographyStylesProvider>
  );
}
