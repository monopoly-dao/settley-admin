import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import CreateSubmissionForm from './_components/CreateSubmissionForm';

export default function Page() {
  return (
    <section className='h-full overflow-y-auto px-[5%] lg:px-10 xl:px-20'>
      <div className='flex items-center gap-4 mb-6 mt-4 lg:mt-0'>
        <Link href='/submissions'>
          <button className='w-8 h-8 rounded-[6px] border flex items-center justify-center'>
            <ArrowLeft className='w-4 h-4' />
          </button>
        </Link>
        <h1 className='text-3xl font-serif tracking-tight font-bold text-gray-900'>
          Create Submission
        </h1>
      </div>

      <p className='text-sm text-gray-500 mb-6'>
        Submit a new property application for review
      </p>

      <div className='w-full max-w-4xl'>
        <CreateSubmissionForm />
      </div>
    </section>
  );
}
