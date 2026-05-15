'use client';

import { Suspense } from 'react';
import ExploreContent from './_components/explore-content';

export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="text-center py-8 xs:py-12 md:py-16">
        <div className="animate-spin rounded-full h-10 xs:h-12 md:h-16 w-10 xs:w-12 md:w-16 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-3 xs:mt-4 md:mt-6 text-xs xs:text-sm md:text-base text-gray-600">Carregando dados...</p>
      </div>
    }>
      <ExploreContent />
    </Suspense>
  );
}
