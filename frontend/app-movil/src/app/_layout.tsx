import { Stack } from 'expo-router';

const originalFetch = globalThis.fetch.bind(globalThis);

globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const urlStr =
    typeof input === 'string'
      ? input
      : input instanceof URL
      ? input.toString()
      : input.url;

  if (
    urlStr.includes('ngrok-free.dev') ||
    urlStr.includes('ngrok-free.app') ||
    urlStr.includes('ngrok.app')
  ) {
    const headers = new Headers(init?.headers);
    headers.set('ngrok-skip-browser-warning', 'true');
    return originalFetch(input, { ...init, headers });
  }

  return originalFetch(input, init);
};

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: 'Inicio' }}
      />
      <Stack.Screen
        name="scanner"
        options={{ title: 'Escanear producto' }}
      />
    </Stack>
  );
}
