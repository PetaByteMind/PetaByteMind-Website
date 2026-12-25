import type { Metadata } from 'next';
import { IdeShell } from '@/components/shell/IdeShell';
import { IDE_META, isLanguage, pageMetadata } from '@/lib/i18n';

export async function generateMetadata({ params }: PageProps<'/[lang]/ide'>): Promise<Metadata> {
  const { lang } = await params;
  return isLanguage(lang) ? pageMetadata(lang, IDE_META[lang], '/ide') : {};
}

export default function IdePage() {
  return <IdeShell />;
}
