import { Component } from 'react';
import { Button, Center, Stack, Text } from '@mantine/core';

// Menangkap galat render supaya layar tidak kosong.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Center py={80}>
        <Stack align="center" spacing="sm" sx={{ maxWidth: 420, textAlign: 'center' }}>
          <Text weight={700} size="lg">
            Halaman ini gagal ditampilkan
          </Text>
          <Text size="sm" color="dimmed">
            Muat ulang halaman. Bila masih terjadi, atur ulang data contoh dari menu peran di bilah atas.
          </Text>
          <Button onClick={() => window.location.reload()}>Muat ulang</Button>
        </Stack>
      </Center>
    );
  }
}
