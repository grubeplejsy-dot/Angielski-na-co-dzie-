import { Component, ReactNode, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

/** Zamiast czarnego ekranu pokazuje treść błędu, żeby dało się go zgłosić. */
type Listener = (e: Error) => void;
let last: Error | null = null;
const subs = new Set<Listener>();

declare const ErrorUtils: { getGlobalHandler: () => (e: Error, fatal?: boolean) => void; setGlobalHandler: (f: (e: Error, fatal?: boolean) => void) => void } | undefined;

if (typeof ErrorUtils !== 'undefined') {
  const prev = ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((e, fatal) => {
    last = e;
    subs.forEach(f => f(e));
    if (!fatal) prev(e, fatal);
  });
}

function ErrorView({ error }: { error: Error }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', paddingTop: 60, paddingHorizontal: 18 }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: '#b00020', marginBottom: 10 }}>Ups, aplikacja napotkała błąd</Text>
      <Text style={{ fontSize: 16, color: '#222', marginBottom: 12 }}>Zrób zrzut ekranu i wyślij go, żeby dało się to szybko naprawić.</Text>
      <ScrollView>
        <Text selectable style={{ fontSize: 14, color: '#000', fontFamily: 'monospace' }}>
          {String(error?.message ?? error)}
          {'\n\n'}
          {String(error?.stack ?? '').slice(0, 3000)}
        </Text>
      </ScrollView>
    </View>
  );
}

export function GlobalCrash({ children }: { children: ReactNode }) {
  const [err, setErr] = useState<Error | null>(last);
  useEffect(() => {
    subs.add(setErr);
    return () => {
      subs.delete(setErr);
    };
  }, []);
  if (err) return <ErrorView error={err} />;
  return <Boundary>{children}</Boundary>;
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? <ErrorView error={this.state.error} /> : this.props.children;
  }
}
