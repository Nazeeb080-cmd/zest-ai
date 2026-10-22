interface Props {
  children: React.ReactNode;
}

export default function CallLayout({ children }: Props) {
  return (
    <main className="fixed inset-0 z-50 h-dvh min-h-[360px] w-screen overflow-hidden bg-black">
      {children}
    </main>
  );
}
