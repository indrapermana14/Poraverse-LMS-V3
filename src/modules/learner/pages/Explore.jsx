import { Container, Text } from '@mantine/core';
import { useLearnerCourses } from '@/data/hooks';
import { PageLoader } from '@/components/ui';
import CourseExplorer from '../components/CourseExplorer';

export default function Explore() {
  const { data, isLoading } = useLearnerCourses();
  if (isLoading) return <PageLoader />;
  return (
    <Container size={1280}>
      <Text weight={700} sx={{ fontSize: 28 }}>
        Jelajah kursus
      </Text>
      <Text color="dimmed" mb="lg">
        {data.length} kursus tersedia untuk pekerja Pelindo Group
      </Text>
      <CourseExplorer courses={data} pageSize={12} />
    </Container>
  );
}
