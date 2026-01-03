import NewsClient from './NewsClient';

interface NewsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const query = params.q || '';
  const category = params.category || 'all';
  
  return <NewsClient initialQuery={query} initialCategory={category} />;
}

