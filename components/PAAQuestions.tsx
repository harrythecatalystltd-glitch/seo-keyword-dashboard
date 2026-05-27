import { PAA } from '@/types';
import { HelpCircle } from 'lucide-react';

interface Props {
  questions: PAA[];
}

export default function PAAQuestions({ questions }: Props) {
  if (!questions.length) {
    return (
      <div className="card">
        <p className="section-title">People Also Ask</p>
        <p className="text-sm text-slate-500">No PAA questions found for this keyword.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <p className="section-title">People Also Ask ({questions.length})</p>
      <div className="space-y-2">
        {questions.map((q, i) => (
          <div key={i} className="flex items-start gap-2.5 py-2 border-t border-slate-800 first:border-0 first:pt-0">
            <HelpCircle className="w-4 h-4 text-emerald-500/60 flex-none mt-0.5" />
            <div>
              <p className="text-sm text-slate-200">{q.question}</p>
              {q.snippet && (
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{q.snippet}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
