import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SortableCard from './SortableCard';

const columnConfig = {
  saved: { label: 'Saved', color: 'bg-gray-400' },
  applied: { label: 'Applied', color: 'bg-blue-500' },
  interview: { label: 'Interview', color: 'bg-yellow-500' },
  offer: { label: 'Offer', color: 'bg-green-500' },
  rejected: { label: 'Rejected', color: 'bg-red-500' },
};

const KanbanColumn = ({ status, applications, onEdit, onDelete }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const config = columnConfig[status];

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col w-72 flex-shrink-0 bg-gray-50 rounded-xl border border-gray-200 
        ${isOver ? 'ring-2 ring-primary-300 bg-primary-50/30' : ''} transition-colors`}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200">
        <div className={`w-2.5 h-2.5 rounded-full ${config.color}`} />
        <h3 className="text-sm font-semibold text-gray-700">{config.label}</h3>
        <span className="ml-auto text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
          {applications.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 p-3 space-y-2.5 overflow-y-auto max-h-[calc(100vh-16rem)]">
        <SortableContext
          items={applications.map((a) => a._id)}
          strategy={verticalListSortingStrategy}
        >
          {applications.map((app) => (
            <SortableCard
              key={app._id}
              application={app}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>

        {applications.length === 0 && (
          <div className="text-center py-8 text-sm text-gray-400">
            Drop applications here
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
