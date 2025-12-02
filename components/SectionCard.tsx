import React from 'react';
import ReactMarkdown from 'react-markdown';

interface SectionCardProps {
  title: string;
  icon: React.ReactNode;
  content: string;
  colorClass: string;
}

const SectionCard: React.FC<SectionCardProps> = ({ title, icon, content, colorClass }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full`}>
      <div className={`${colorClass} px-6 py-4 border-b border-slate-100 flex items-center gap-3`}>
        <div className="bg-white/90 p-2 rounded-lg shadow-sm text-slate-700">
          {icon}
        </div>
        <h3 className="font-bold text-lg text-slate-800">{title}</h3>
      </div>
      <div className="p-6 prose prose-slate prose-sm max-w-none flex-grow">
        {content ? (
          <ReactMarkdown
            components={{
              ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2" {...props} />,
              li: ({node, ...props}) => <li className="text-slate-600 leading-relaxed" {...props} />,
              strong: ({node, ...props}) => <strong className="font-semibold text-slate-800" {...props} />,
              p: ({node, ...props}) => <p className="mb-4 last:mb-0 text-slate-600" {...props} />
            }}
          >
            {content}
          </ReactMarkdown>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-8">
            <span className="text-sm">No data available for this section.</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SectionCard;