import { Suspense } from 'react';
import SearchPageClient from './SearchPageClient';

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q || '';
  const type = params.type || 'content';

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchPageClient initialQuery={query} initialType={type} />
    </Suspense>
  );
}

