import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Alert, Avatar, Badge, Box, Button, Group, Loader, Modal, Paper, Stack, Text, Textarea, UnstyledButton } from '@mantine/core';
import { IconCalendarTime, IconEyeOff, IconLock, IconMessageCircle, IconMessages, IconSend } from '@tabler/icons-react';
import { FORUM_MAX, FORUM_MIN_REASON } from '@/data/forumApi';
import { useDeleteForumPost, useForum, usePostForum, useSetForumPostHidden } from '@/data/forumHooks';
import { formatDate, initials } from '@/data/format';

// Forum kursus, kelas, atau chapter. Satu komponen untuk tiga tingkat:
//   <ForumPanel level="course" courseId={...} />
//   <ForumPanel level="class" classId={...} />
//   <ForumPanel level="chapter" classId={...} chapterId={...} />
// Siapa yang membuka, boleh menulis atau tidak, dan masa forum dihitung di
// forumApi dari pengguna aktif dan tanggal kelas. Bisa ditaruh di bagian
// halaman penuh maupun di dalam tab sempit.

const FIRST_POSTS = 5;
const MORE_POSTS = 10;
const FIRST_REPLIES = 2;

function agoText(at) {
  const t = dayjs(at);
  const minutes = dayjs().diff(t, 'minute');
  if (minutes < 1) return 'baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = dayjs().diff(t, 'hour');
  if (hours < 24 && dayjs().isSame(t, 'day')) return `${hours} jam lalu`;
  if (dayjs().subtract(1, 'day').isSame(t, 'day')) return `kemarin ${t.format('HH.mm')}`;
  return `${formatDate(at)}, ${t.format('HH.mm')}`;
}

const linkSx = { fontSize: 13, fontWeight: 600, color: '#475467', '&:hover': { color: '#101828', textDecoration: 'underline' } };

function Composer({ placeholder, submitLabel, busy, onSubmit, onCancel, autoFocus, writer }) {
  const [text, setText] = useState('');
  const trimmed = text.trim();
  const send = () => {
    if (!trimmed || busy) return;
    onSubmit(trimmed, () => setText(''));
  };
  return (
    <Box>
      <Textarea
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        placeholder={placeholder}
        autosize
        minRows={2}
        maxRows={8}
        maxLength={FORUM_MAX}
        autoFocus={autoFocus}
        disabled={busy}
        aria-label={placeholder}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
        }}
      />
      <Group position="apart" mt={8} spacing="xs" align="center">
        <Text size="xs" color="dimmed" sx={{ flex: '1 1 160px', minWidth: 0 }}>
          {writer ? `Anda menulis sebagai ${writer}. ` : ''}
          {text.length > FORUM_MAX - 200 ? `${text.length}/${FORUM_MAX} karakter` : ''}
        </Text>
        <Group spacing="xs" noWrap>
          {onCancel && (
            <Button variant="default" size="xs" onClick={onCancel} disabled={busy}>
              Batal
            </Button>
          )}
          <Button size="xs" leftIcon={<IconSend size={14} />} onClick={send} loading={busy} disabled={!trimmed}>
            {submitLabel}
          </Button>
        </Group>
      </Group>
    </Box>
  );
}

function PostBody({ post }) {
  if (post.deleted) {
    return (
      <Text size="sm" color="dimmed" italic mt={4}>
        Tulisan ini dihapus oleh penulisnya.
      </Text>
    );
  }
  if (post.hidden) {
    return (
      <Box mt={6} p="xs" sx={{ background: '#F9FAFB', border: '1px dashed #D0D5DD', borderRadius: 10 }}>
        <Group spacing={6} noWrap align="center">
          <IconEyeOff size={15} color="#667085" style={{ flexShrink: 0 }} />
          <Text size="sm" color="dimmed" weight={600}>
            Disembunyikan oleh penyelenggara
          </Text>
        </Group>
        {post.hiddenReason && (
          <Text size="sm" mt={4}>
            Alasan: {post.hiddenReason}
          </Text>
        )}
        {post.text && (
          <Text size="sm" color="dimmed" mt={4} sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {post.mine ? 'Tulisan Anda: ' : 'Isi tulisan: '}
            {post.text}
          </Text>
        )}
      </Box>
    );
  }
  return (
    <Text size="sm" mt={4} sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.55 }}>
      {post.text}
    </Text>
  );
}

function PostItem({ post, small, actions, children }) {
  const size = small ? 28 : 36;
  return (
    <Box sx={{ display: 'flex', gap: small ? 10 : 12, alignItems: 'flex-start' }}>
      <Avatar radius="xl" size={size} color={post.author.organizer ? 'pelindo' : post.author.trainer ? 'teal' : 'gray'} sx={{ flexShrink: 0 }}>
        {initials(post.author.name)}
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Group spacing={6} align="center">
          <Text size="sm" weight={700} sx={{ wordBreak: 'break-word' }}>
            {post.deleted ? 'Tulisan dihapus' : post.author.name}
          </Text>
          {!post.deleted && post.author.organizer && (
            <Badge size="xs" color="pelindo" variant="filled" sx={{ textTransform: 'none' }}>
              Penyelenggara
            </Badge>
          )}
          {!post.deleted && post.author.trainer && (
            <Badge size="xs" color="teal" variant="filled" sx={{ textTransform: 'none' }}>
              Trainer
            </Badge>
          )}
          {!post.deleted && post.mine && (
            <Badge size="xs" color="gray" variant="light" sx={{ textTransform: 'none' }}>
              Anda
            </Badge>
          )}
        </Group>
        <Text size="xs" color="dimmed">
          {!post.deleted && post.author.org ? `${post.author.org} · ` : ''}
          {agoText(post.at)}
        </Text>
        <PostBody post={post} />
        {actions}
        {children}
      </Box>
    </Box>
  );
}

function Thread({ post, thread, onAskDelete, onAskHide, onUnhide }) {
  const send = usePostForum();
  const [replying, setReplying] = useState(false);
  const [allReplies, setAllReplies] = useState(false);
  const replies = allReplies ? post.replies : post.replies.slice(0, FIRST_REPLIES);
  const rest = post.replies.length - replies.length;

  const actionsOf = (p, top) => {
    const items = [];
    if (top && p.canReply) items.push(<UnstyledButton key="r" sx={linkSx} onClick={() => setReplying((v) => !v)}>Balas</UnstyledButton>);
    if (p.canDelete) items.push(<UnstyledButton key="d" sx={linkSx} onClick={() => onAskDelete(p)}>Hapus</UnstyledButton>);
    if (p.canHide) items.push(<UnstyledButton key="h" sx={linkSx} onClick={() => onAskHide(p)}>Sembunyikan</UnstyledButton>);
    if (p.canUnhide) items.push(<UnstyledButton key="u" sx={linkSx} onClick={() => onUnhide(p)}>Tampilkan lagi</UnstyledButton>);
    if (!items.length) return null;
    return (
      <Group spacing="md" mt={6}>
        {items}
      </Group>
    );
  };

  return (
    <PostItem post={post} actions={actionsOf(post, true)}>
      {(post.replies.length > 0 || replying) && (
        <Stack spacing="sm" mt="sm" pl="sm" sx={{ borderLeft: '2px solid #EEF1F5' }}>
          {replies.map((r) => (
            <PostItem key={r.id} post={r} small actions={actionsOf(r, false)} />
          ))}
          {rest > 0 && (
            <UnstyledButton sx={linkSx} onClick={() => setAllReplies(true)}>
              Lihat {rest} balasan lain
            </UnstyledButton>
          )}
          {replying && (
            <Composer
              placeholder={`Balas ${post.author.name}…`}
              submitLabel="Kirim balasan"
              autoFocus
              busy={send.isLoading}
              onCancel={() => setReplying(false)}
              onSubmit={(text, clear) =>
                send.mutate(
                  { ...thread, parentId: post.id, text },
                  {
                    onSuccess: () => {
                      clear();
                      setReplying(false);
                      setAllReplies(true);
                    },
                  },
                )
              }
            />
          )}
        </Stack>
      )}
    </PostItem>
  );
}

function HideModal({ post, onClose }) {
  const hide = useSetForumPostHidden();
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (post) setReason('');
  }, [post]);
  const short = reason.trim().length < FORUM_MIN_REASON;
  return (
    <Modal opened={!!post} onClose={onClose} title="Sembunyikan tulisan" centered closeOnClickOutside={false}>
      {post && (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Tulisan {post.author.name} tidak lagi terbaca peserta lain. Penulisnya diberi tahu beserta alasan Anda, dan Anda bisa menampilkannya lagi kapan saja.
          </Text>
          <Paper p="xs" sx={{ background: '#F9FAFB', border: '1px solid #EEF1F5', borderRadius: 10 }}>
            <Text size="sm" lineClamp={4} sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {post.text}
            </Text>
          </Paper>
          <Textarea
            label="Alasan"
            description={`Minimal ${FORUM_MIN_REASON} karakter. Contoh: memuat data pribadi, di luar topik kelas.`}
            value={reason}
            onChange={(e) => setReason(e.currentTarget.value)}
            autosize
            minRows={2}
            maxLength={300}
            withAsterisk
            data-autofocus
          />
          <Group position="right" spacing="xs">
            <Button variant="default" onClick={onClose} disabled={hide.isLoading}>
              Batal
            </Button>
            <Button color="red" loading={hide.isLoading} disabled={short} onClick={() => hide.mutate({ id: post.id, hidden: true, reason }, { onSuccess: onClose })}>
              Sembunyikan
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

function DeleteModal({ post, onClose }) {
  const del = useDeleteForumPost();
  return (
    <Modal opened={!!post} onClose={onClose} title="Hapus tulisan ini?" centered size="sm">
      <Stack spacing="sm">
        <Text size="sm" color="dimmed">
          Tulisan yang dihapus tidak bisa dikembalikan.{post?.replies?.length ? ' Balasan dari orang lain tetap terlihat.' : ''}
        </Text>
        <Group position="right" spacing="xs">
          <Button variant="default" onClick={onClose} disabled={del.isLoading}>
            Batal
          </Button>
          <Button color="red" loading={del.isLoading} onClick={() => del.mutate({ id: post.id }, { onSuccess: onClose })}>
            Hapus
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

const EMPTY_TEXT = {
  course: 'Belum ada tulisan di forum kursus ini.',
  class: 'Belum ada tulisan di forum kelas ini.',
  chapter: 'Belum ada tulisan tentang chapter ini.',
};

export default function ForumPanel({ level = 'class', courseId, classId, chapterId, withTitle = true }) {
  const thread = { level, courseId, classId, chapterId };
  const { data, isLoading, isError, refetch } = useForum(thread);
  const send = usePostForum();
  const unhide = useSetForumPostHidden();
  const [shown, setShown] = useState(FIRST_POSTS);
  const [toDelete, setToDelete] = useState(null);
  const [toHide, setToHide] = useState(null);

  // Pindah kelas atau chapter: mulai lagi dari daftar pendek.
  useEffect(() => {
    setShown(FIRST_POSTS);
  }, [level, courseId, classId, chapterId]);

  if (isLoading) {
    return (
      <Group spacing="xs" py="md">
        <Loader size="sm" />
        <Text size="sm" color="dimmed">
          Memuat forum…
        </Text>
      </Group>
    );
  }
  if (isError || !data) {
    return (
      <Alert color="gray" radius="md">
        <Group position="apart" spacing="xs">
          <Text size="sm">Forum belum bisa dimuat.</Text>
          <Button size="xs" variant="default" onClick={() => refetch()}>
            Coba lagi
          </Button>
        </Group>
      </Alert>
    );
  }

  const open = data.state === 'OPEN';
  const posts = data.posts.slice(0, shown);
  const rest = data.posts.length - posts.length;

  return (
    <Box>
      {withTitle && (
        <Group spacing={8} align="center" mb={2}>
          <IconMessages size={20} color="#475467" />
          <Text weight={700} size="lg">
            {data.title}
          </Text>
          {data.count > 0 && (
            <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
              {data.count} tulisan
            </Badge>
          )}
        </Group>
      )}
      <Text size="sm" color="dimmed" mb="sm">
        {data.scopeText}
        {open ? ` ${data.periodText}` : ''}
      </Text>

      {!open && (
        <Alert color={data.state === 'UPCOMING' ? 'blue' : 'gray'} radius="md" mb="sm" icon={data.state === 'UPCOMING' ? <IconCalendarTime size={18} /> : <IconLock size={18} />} title={data.state === 'UPCOMING' ? 'Forum belum dibuka' : 'Forum hanya bisa dibaca'}>
          <Text size="sm">{data.periodText}</Text>
        </Alert>
      )}

      <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
        {data.canPost && (
          <Box p="md" sx={{ borderBottom: '1px solid #EEF1F5', background: '#FCFCFD' }}>
            <Composer
              placeholder={level === 'chapter' ? 'Tanyakan atau tanggapi materi chapter ini…' : 'Tulis pertanyaan atau tanggapan Anda…'}
              submitLabel="Kirim"
              busy={send.isLoading && !send.variables?.parentId}
              writer={data.viewer.organizer ? `Penyelenggara${data.viewer.org ? ` (${data.viewer.org})` : ''}` : data.viewer.trainer ? 'Trainer' : ''}
              onSubmit={(text, clear) => send.mutate({ ...thread, text }, { onSuccess: clear })}
            />
          </Box>
        )}
        {open && !data.canPost && data.cannotPostText && (
          <Box px="md" py="sm" sx={{ borderBottom: '1px solid #EEF1F5', background: '#FCFCFD' }}>
            <Group spacing={8} noWrap align="flex-start">
              <IconLock size={16} color="#667085" style={{ flexShrink: 0, marginTop: 2 }} />
              <Text size="sm" color="dimmed">
                {data.cannotPostText}
              </Text>
            </Group>
          </Box>
        )}

        {posts.length === 0 ? (
          <Stack align="center" spacing={6} py={32} px="md" sx={{ textAlign: 'center' }}>
            <IconMessageCircle size={28} color="#98A2B3" />
            <Text weight={600}>{EMPTY_TEXT[level]}</Text>
            <Text size="sm" color="dimmed" maw={380}>
              {data.canPost ? 'Jadilah yang pertama bertanya atau berbagi pengalaman.' : data.state === 'UPCOMING' ? 'Tulisan bisa dikirim setelah forum dibuka.' : 'Tidak ada tulisan selama forum ini dibuka.'}
            </Text>
          </Stack>
        ) : (
          <Box>
            {posts.map((p, i) => (
              <Box key={p.id} p="md" sx={{ borderTop: i === 0 ? 'none' : '1px solid #EEF1F5' }}>
                <Thread post={p} thread={thread} onAskDelete={setToDelete} onAskHide={setToHide} onUnhide={(x) => unhide.mutate({ id: x.id, hidden: false })} />
              </Box>
            ))}
            {rest > 0 && (
              <Box p="sm" sx={{ borderTop: '1px solid #EEF1F5', textAlign: 'center' }}>
                <Button variant="subtle" size="xs" onClick={() => setShown((n) => n + MORE_POSTS)}>
                  Tampilkan {Math.min(rest, MORE_POSTS)} tulisan lain
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Paper>

      {data.hasSample && (
        <Text size="xs" color="dimmed" mt={6}>
          Prototype: sebagian tulisan adalah data contoh.
        </Text>
      )}

      <HideModal post={toHide} onClose={() => setToHide(null)} />
      <DeleteModal post={toDelete} onClose={() => setToDelete(null)} />
    </Box>
  );
}
