import { useEffect, useState } from 'react';
import { Box } from '@mantine/core';
import { SegmentTabs, Surface } from '@/components/ui';
import ForumPanel from './ForumPanel';

// Forum di ruang belajar: forum chapter (saat chapter dibuka) dan forum kelas.
// Saat kuis chapter belum dikirim, forum chapter disembunyikan supaya jawaban tidak dibahas dulu.
export default function ClassroomForum({ classId, chapterId, chapterTitle, hideChapter = false }) {
  const hasChapter = !!chapterId && !hideChapter;
  const [tab, setTab] = useState(hasChapter ? 'chapter' : 'class');
  useEffect(() => {
    setTab(hasChapter ? 'chapter' : 'class');
  }, [hasChapter, chapterId]);
  const active = hasChapter ? tab : 'class';

  return (
    <Surface p="lg" mt="lg">
      {hasChapter && (
        <Box mb="md">
          <SegmentTabs
            value={active}
            onChange={setTab}
            items={[
              { value: 'chapter', label: 'Forum chapter' },
              { value: 'class', label: 'Forum kelas' },
            ]}
          />
        </Box>
      )}
      {active === 'chapter' ? (
        <ForumPanel key={chapterId} level="chapter" classId={classId} chapterId={chapterId} withTitle={false} />
      ) : (
        <ForumPanel level="class" classId={classId} withTitle={!hasChapter} />
      )}
    </Surface>
  );
}
